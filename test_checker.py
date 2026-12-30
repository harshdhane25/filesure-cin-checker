import unittest

from app import app
from checker import check_list, check_one


class CheckerTests(unittest.TestCase):
    def test_valid_cin(self):
        r = check_one(" l17110mh1973plc019786 ")
        self.assertEqual((r["valid"], r["listing"], r["state"], r["year"]), (True, "Listed", "Maharashtra", 1973))

    def test_letter_o(self):
        self.assertIn("letter O", check_one("U72900MH2O16PTC281055")["errors"][0])

    def test_wrong_length(self):
        self.assertIn("has 20", check_one("U72900MH2016PTC28105")["errors"][0])

    def test_llpin_and_duplicate(self):
        results = check_list("AAA-1234\n\nAAA-1234")["results"]
        self.assertTrue(results[0]["valid"])
        self.assertIn("Duplicate", results[1]["warnings"][0])

    def test_fix_highlight_and_summary(self):
        wrong = check_one("U72900MH2O16PTC281055")
        self.assertEqual((wrong["fix"], wrong["bad"]), ("U72900MH2016PTC281055", [3]))
        self.assertIn("Maharashtra in 1973", check_one("L17110MH1973PLC019786")["summary"])

    def test_server(self):
        client = app.test_client()
        self.assertEqual(client.get("/").status_code, 200)
        self.assertEqual(client.get("/app.js").status_code, 200)
        self.assertEqual(client.post("/api/check", data="bad").status_code, 400)
        self.assertEqual(client.post("/api/check", json={"text": "A" * 600_000}).status_code, 413)


if __name__ == "__main__":
    unittest.main()
