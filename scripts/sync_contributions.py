"""Fetch only aggregate GitHub contribution counts; never store a token or repo details."""
import calendar
import json
import os
from pathlib import Path
import sys
from datetime import date, datetime, timedelta, timezone
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
LOGIN = "saadshr"
QUERY = """query($login:String!,$from:DateTime!,$to:DateTime!){
  user(login:$login){contributionsCollection(from:$from,to:$to){
    contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}
  }}
}"""
LEVELS = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"]


def three_months_before(day):
    month_index = day.year * 12 + day.month - 4
    year, month = divmod(month_index, 12)
    month += 1
    return date(year, month, min(day.day, calendar.monthrange(year, month)[1]))


def normalize(payload, today):
    if payload.get("errors"):
        raise ValueError("GitHub GraphQL rejected the contribution query")
    start = three_months_before(today)
    days = []
    for week in payload["data"]["user"]["contributionsCollection"]["contributionCalendar"]["weeks"]:
        for item in week["contributionDays"]:
            day = date.fromisoformat(item["date"])
            if start <= day <= today:
                count = item["contributionCount"]
                if type(count) is not int or count < 0:
                    raise ValueError("Invalid contribution count")
                days.append({"date": day.isoformat(), "count": count, "level": LEVELS.index(item["contributionLevel"])})
    days.sort(key=lambda item: item["date"])
    expected = [(start + timedelta(days=n)).isoformat() for n in range((today - start).days + 1)]
    if [item["date"] for item in days] != expected:
        raise ValueError("Missing or duplicate contribution dates; previous snapshot preserved")
    return {"login": LOGIN, "from": start.isoformat(), "to": today.isoformat(),
            "updatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "total": sum(item["count"] for item in days), "days": days}


def main():
    token = os.environ.get("GH_TOKEN")
    if not token:
        raise ValueError("GH_TOKEN must be supplied through the environment")
    today = datetime.now(timezone.utc).date()
    start = three_months_before(today)
    body = json.dumps({"query": QUERY, "variables": {"login": LOGIN,
        "from": f"{start}T00:00:00Z", "to": f"{today}T23:59:59Z"}}).encode()
    request = Request("https://api.github.com/graphql", data=body, headers={
        "Authorization": f"Bearer {token}", "Content-Type": "application/json", "User-Agent": "saadshr-portfolio"})
    with urlopen(request, timeout=30) as response:
        snapshot = normalize(json.load(response), today)
    folder = ROOT / "assets/data"
    folder.mkdir(parents=True, exist_ok=True)
    encoded = json.dumps(snapshot, ensure_ascii=True, separators=(",", ":"))
    # Both forms share one validated snapshot. JS also supports opening index.html locally.
    (folder / "github-contributions.json").write_text(encoded + "\n", encoding="utf-8")
    (folder / "github-contributions.js").write_text("window.PORTFOLIO_CONTRIBUTIONS = " + encoded + ";\n", encoding="utf-8")
    print(f"Updated {len(snapshot['days'])} days: {snapshot['from']} to {snapshot['to']}")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        # Never print request headers, environment or credential helper output.
        print(f"Contribution sync failed: {type(error).__name__}: {error}", file=sys.stderr)
        sys.exit(1)
