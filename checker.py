"""All CIN and LLPIN rules live in this file."""
import re
from datetime import date

MAX_ENTRIES = 5000

STATES = {
    "AN": "Andaman and Nicobar Islands", "AP": "Andhra Pradesh", "AR": "Arunachal Pradesh", "AS": "Assam",
    "BR": "Bihar", "CH": "Chandigarh", "CT": "Chhattisgarh", "DN": "Dadra and Nagar Haveli", "DD": "Daman and Diu",
    "DL": "Delhi", "DC": "Delhi (ROC Delhi-II)", "GA": "Goa", "GJ": "Gujarat", "HR": "Haryana",
    "HP": "Himachal Pradesh", "JK": "Jammu and Kashmir", "JH": "Jharkhand", "KA": "Karnataka", "KL": "Kerala",
    "LH": "Ladakh", "LD": "Lakshadweep", "MP": "Madhya Pradesh", "MH": "Maharashtra",
    "PN": "Maharashtra (ROC Pune)", "MR": "Maharashtra (ROC Mumbai-II)", "ME": "Maharashtra (ROC Nagpur)",
    "MN": "Manipur", "ML": "Meghalaya", "MZ": "Mizoram", "NL": "Nagaland", "OR": "Odisha", "OD": "Odisha",
    "PY": "Puducherry", "PB": "Punjab", "RJ": "Rajasthan", "SK": "Sikkim", "TN": "Tamil Nadu",
    "TZ": "Tamil Nadu (ROC Coimbatore)", "TG": "Telangana", "TS": "Telangana", "TR": "Tripura",
    "UP": "Uttar Pradesh", "UW": "Uttar Pradesh (ROC UP-II)", "UR": "Uttarakhand", "UT": "Uttarakhand",
    "WB": "West Bengal", "WR": "West Bengal (ROC Kolkata-II)",
}
TYPES = {
    "PTC": "Private limited", "PLC": "Public limited", "OPC": "One Person Company",
    "NPL": "Section 8 (not for profit)", "GOI": "Central government company", "SGC": "State government company",
    "FTC": "Private, foreign subsidiary", "FLC": "Public, foreign subsidiary",
    "GAP": "Public, limited by guarantee", "GAT": "Private, limited by guarantee",
    "ULL": "Public, unlimited liability", "ULT": "Private, unlimited liability",
}


def check_one(text):
    code = re.sub(r"[\s\u200b]", "", text.upper()).replace("–", "-").replace("—", "-")
    result = {"input": text, "id": code, "kind": "Unknown", "listing": None, "industry": None,
              "state": None, "year": None, "type": None, "errors": [], "warnings": []}
    errors = result["errors"]

    if re.fullmatch(r"[A-Z]{3}-?[0-9]{4}", code):
        result.update(kind="LLP", listing="Not applicable")
        if "-" not in code:
            errors.append(f"Add a hyphen: {code[:3]}-{code[3:]}")
    elif re.fullmatch(r"F[0-9]{5}", code):
        errors.append("This is a foreign company number (FCRN), not a CIN or LLPIN.")
    elif len(code) <= 10:
        errors.append("Not an LLPIN (like AAA-1234) and too short for a CIN.")
    elif not re.fullmatch(r"[A-Z0-9]+", code):
        errors.append("A CIN can only contain letters and digits.")
    elif len(code) != 21:
        errors.append(f"A CIN has 21 characters. This has {len(code)}.")
    else:
        result["kind"] = "Company"
        check_cin(code, result)
        result["bad"], result["fix"] = bad_parts(code), suggest_fix(code)

    result["valid"] = not errors
    result["summary"] = summarize(result) if result["valid"] else None
    return result


def check_cin(code, result):
    """Check each of the six parts of a 21-character CIN."""
    errors = result["errors"]

    def digits(start, end, name):
        for position in range(start, end):
            char = code[position]
            if char not in "0123456789":
                hint = " Did you type the letter O for zero?" if char == "O" else ""
                errors.append(f'Character {position + 1} ({name}) must be a digit, not "{char}".{hint}')
                return False
        return True

    listing, state, company_type = code[0], code[6:8], code[12:15]
    if listing in "LU":
        result["listing"] = "Listed" if listing == "L" else "Unlisted"
    else:
        errors.append(f'Character 1 must be L (listed) or U (unlisted), not "{listing}".')
    if digits(1, 6, "industry code"):
        result["industry"] = code[1:6]
    result["state"] = STATES.get(state)
    if not result["state"]:
        errors.append(f'Characters 7–8: "{state}" is not a known state or ROC code.')
    if digits(8, 12, "year"):
        year = int(code[8:12])
        if 1850 <= year <= date.today().year:
            result["year"] = year
        else:
            errors.append(f"Characters 9–12: {year} is not a possible incorporation year.")
    result["type"] = TYPES.get(company_type)
    if not result["type"]:
        errors.append(f'Characters 13–15: "{company_type}" is not a known company type.')
    if digits(15, 21, "registration number") and code[15:] == "000000":
        errors.append("The registration number cannot be 000000.")
    if listing == "L" and company_type in ("PTC", "OPC"):
        result["warnings"].append("A listed private company is unusual. Verify on MCA.")


def check_list(text):
    items = [part.strip() for part in re.split(r"[\n,;\t]+", text) if part.strip()]
    results, seen = [], {}
    for number, item in enumerate(items[:MAX_ENTRIES], start=1):
        result = check_one(item)
        if result["id"] in seen:
            result["warnings"].append(f"Duplicate of entry {seen[result['id']]}.")
        else:
            seen[result["id"]] = number
        results.append(result)
    return {"results": results, "skipped": max(0, len(items) - MAX_ENTRIES)}


PARTS = [(0, 1), (1, 6), (6, 8), (8, 12), (12, 15), (15, 21)]


def bad_parts(code):
    """Numbers (0 to 5) of the CIN parts that are wrong, so the page can highlight them."""
    year = code[8:12]
    checks = [
        code[0] in "LU",
        code[1:6].isdigit(),
        code[6:8] in STATES,
        year.isdigit() and 1850 <= int(year) <= date.today().year,
        code[12:15] in TYPES,
        code[15:].isdigit() and code[15:] != "000000",
    ]
    return [number for number, ok in enumerate(checks) if not ok]


def suggest_fix(code):
    """Swap look-alikes (O/0, I/1). Return the new code only if it then passes every check."""
    to_digit, to_letter = str.maketrans("OI", "01"), str.maketrans("01", "OI")
    fixed = "".join(code[start:end].translate(to_digit if number % 2 else to_letter)
                    for number, (start, end) in enumerate(PARTS))
    return fixed if fixed != code and not bad_parts(fixed) else None


def summarize(result):
    """One plain-English line for a valid number."""
    if result["kind"] == "LLP":
        return "Limited Liability Partnership. An LLPIN does not show the state or year."
    age = date.today().year - result["year"]
    ago = f" ({age} years ago)" if age > 1 else ""
    return (f'{result["type"]}, {result["listing"].lower()}. '
            f'Registered in {result["state"]} in {result["year"]}{ago}.')
