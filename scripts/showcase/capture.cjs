// Existing Playwright + existing Chrome only. No browser download, no npm install.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
async function capture(browser, jobs, destination){
  fs.mkdirSync(destination,{recursive:true});
  const manifest=[];
  for(const job of jobs){
    const u=new URL(job.url);
    if(u.username||u.password||u.search) throw Error('Use a sanitized URL without credentials or query parameters.');
    const out=path.join(destination,job.name+'.png');
    if(fs.existsSync(out)) throw Error('Refusing to overwrite '+out);
    const viewport=job.viewport||{width:1920,height:1080};
    const dpr=job.dpr||2;
    const context=await browser.newContext({viewport,deviceScaleFactor:dpr,colorScheme:'light',reducedMotion:'reduce'});
    try{
      const page=await context.newPage();
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(job.url,{waitUntil:'load',timeout:60000});
      // App-specific selectors are mandatory: load/networkidle does not prove chart/data readiness.
      for(const selector of job.ready) await page.locator(selector).first().waitFor({state:'visible',timeout:60000});
      if(job.lazy){
        await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=innerHeight){scrollTo(0,y);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}scrollTo(0,0);});
      }
      await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().width).map(i=>i.decode()));});
      // Require settled geometry; bounded polling, not a fixed sleep presented as readiness.
      let previous='', stable=0;
      for(let i=0;i<60 && stable<4;i++){
        const current=JSON.stringify(await page.locator(job.stable||'main').first().boundingBox());
        stable=current===previous?stable+1:0;previous=current;
        await page.waitForTimeout(150);
      }
      if(stable<4) throw Error('Layout did not settle');
      const measured=await page.evaluate(()=>({viewport:{width:innerWidth,height:innerHeight},dpr:devicePixelRatio,fonts:document.fonts.status,overflow:document.documentElement.scrollWidth>innerWidth}));
      if(Math.abs(measured.dpr-dpr)>0.01) throw Error('Unexpected DPR');
      if(errors.length) throw Error('Page errors: '+errors.join('; '));
      const bytes=await page.screenshot({type:'png',scale:'device',fullPage:false,animations:'disabled'});
      const physical={width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20)};
      if(physical.width!==viewport.width*dpr||physical.height!==viewport.height*dpr) throw Error('Unexpected PNG dimensions');
      fs.writeFileSync(out,bytes,{flag:'wx'});
      manifest.push({name:job.name,url:job.url,ready:job.ready,...measured,physical,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),browser:browser.version(),captured:new Date().toISOString()});
    }finally{await context.close();}
  }
  fs.writeFileSync(path.join(destination,'capture-manifest.json'),JSON.stringify(manifest,null,2),{flag:'wx'});
  return manifest;
}
module.exports={capture};
if(require.main===module){
  (async()=>{
    const [modules,executable,jobsFile,destination]=process.argv.slice(2);
    if(!destination) throw Error('Usage: node capture.cjs MODULES_PATH CHROME_EXE JOBS_JSON NEW_OUTPUT_DIR');
    const {chromium}=require(require.resolve('playwright',{paths:[modules]}));
    const browser=await chromium.launch({headless:true,executablePath:executable});
    try{console.log(JSON.stringify(await capture(browser,JSON.parse(fs.readFileSync(jobsFile,'utf8').replace(/^\uFEFF/,'')),destination)));}
    finally{await browser.close();}
  })().catch(e=>{console.error(e.message);process.exitCode=1;});
}
