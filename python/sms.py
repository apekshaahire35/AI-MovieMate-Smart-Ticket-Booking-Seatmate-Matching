import requests

api_key = "X0jVYUpOVTAD5YeJj82R7ctAljX2clEpyjQbv4S4D5KtgDJw3cGXFJu1OjIn"
phone = "+918369034436"  # your number
message = "Test SMS from Fast2SMS"

url = f"https://www.fast2sms.com/dev/bulkV2?authorization={api_key}&route=v3&sender_id=FSTSMS&message={message}&numbers={phone}"

response = requests.get(url)
print(response.json())
