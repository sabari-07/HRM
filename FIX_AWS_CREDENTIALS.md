# Fix AWS Credentials Issue

## Problem
Your AWS credentials are **temporary session credentials** (starting with "ASIA"), which expire quickly and require a session token.

## Error
```
UnrecognizedClientException: The security token included in the request is invalid.
```

## Solutions

### Option 1: Get Session Token (Quick Fix - Temporary)

If you're using temporary credentials from AWS Academy, AWS SSO, or assumed role:

1. **Get all three credentials:**
   - Access Key ID (starts with ASIA...)
   - Secret Access Key
   - **Session Token** (this is missing!)

2. **Update `.env` file:**
```env
AWS_ACCESS_KEY_ID=ASIARRUUD675W7SP6POM
AWS_SECRET_ACCESS_KEY=Zs2GfnNUQ++obNRP5/OfQmpIvvsUKRw70+yWQR/h
AWS_SESSION_TOKEN=your-actual-session-token-here
AWS_BEDROCK_REGION=us-east-1
BEDROCK_MODEL_ID=us.anthropic.claude-sonnet-4-20250514-v1:0
```

3. **Where to find session token:**
   - **AWS Academy**: Click "AWS Details" → Copy all three credentials
   - **AWS SSO**: Use `aws sso login` then check `~/.aws/credentials`
   - **Assumed Role**: Get from STS assume-role response

**Note**: These credentials expire (usually 1-12 hours). You'll need to refresh them.

---

### Option 2: Create Permanent IAM User Credentials (Recommended)

1. **Sign in to AWS Console**
   - Go to https://console.aws.amazon.com/

2. **Create IAM User:**
   - Navigate to **IAM** service
   - Click **Users** → **Create user**
   - Username: `easyhire-bedrock-user`
   - Select: **Programmatic access** (Access key)

3. **Attach Permissions:**
   - Click **Attach policies directly**
   - Search and select: **AmazonBedrockFullAccess**
   - Or create custom policy:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": [
           "bedrock:InvokeModel"
         ],
         "Resource": "*"
       }
     ]
   }
   ```

4. **Get Credentials:**
   - After creating user, you'll see:
     - **Access Key ID** (starts with AKIA...)
     - **Secret Access Key** (shown only once!)
   - **Save these securely!**

5. **Update `.env` file:**
```env
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
# Remove or leave empty - not needed for permanent credentials
AWS_SESSION_TOKEN=
AWS_BEDROCK_REGION=us-east-1
BEDROCK_MODEL_ID=us.anthropic.claude-sonnet-4-20250514-v1:0
```

**Benefits**: These credentials don't expire!

---

### Option 3: Use AWS CLI Credentials

If you have AWS CLI configured:

1. **Configure AWS CLI:**
```bash
aws configure
```

2. **Enter your credentials when prompted**

3. **Update `.env` to use default credentials:**
```env
# Leave empty to use AWS CLI credentials
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_SESSION_TOKEN=
AWS_BEDROCK_REGION=us-east-1
BEDROCK_MODEL_ID=us.anthropic.claude-sonnet-4-20250514-v1:0
```

The code will automatically use credentials from `~/.aws/credentials`

---

## Verify Model Access

1. **Go to AWS Bedrock Console**
   - https://console.aws.amazon.com/bedrock/

2. **Check Model Access:**
   - Left sidebar → **Model access**
   - Find: **Anthropic Claude Sonnet 4**
   - Status should be: **Access granted** ✓

3. **If not granted:**
   - Click **Manage model access**
   - Enable **Claude Sonnet 4**
   - Click **Request access**
   - Wait for approval (usually instant)

---

## Test Your Credentials

### Quick Test Script

Create `test_bedrock.py`:

```python
import boto3
import json

# Test with your credentials
client = boto3.client(
    'bedrock-runtime',
    region_name='us-east-1',
    aws_access_key_id='YOUR_ACCESS_KEY',
    aws_secret_access_key='YOUR_SECRET_KEY',
    # aws_session_token='YOUR_SESSION_TOKEN'  # Only if using temporary credentials
)

# Test invoke
try:
    response = client.invoke_model(
        modelId='us.anthropic.claude-sonnet-4-20250514-v1:0',
        body=json.dumps({
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 100,
            "messages": [{
                "role": "user",
                "content": [{"type": "text", "text": "Say hello"}]
            }]
        })
    )
    print("✓ Success! Credentials are working.")
    result = json.loads(response['body'].read())
    print(f"Response: {result['content'][0]['text']}")
except Exception as e:
    print(f"✗ Error: {e}")
```

Run:
```bash
cd backend
python test_bedrock.py
```

---

## After Fixing Credentials

1. **Update `.env` file** with correct credentials
2. **Restart backend server:**
```bash
cd backend
uvicorn app.main:app --reload
```

3. **Test in frontend:**
   - Go to Create Job page
   - Fill in job details
   - Click "Generate Skills"
   - Should work now!

---

## Common Issues

### "Access Denied"
- **Cause**: IAM user doesn't have Bedrock permissions
- **Fix**: Add `AmazonBedrockFullAccess` policy to IAM user

### "Model not found"
- **Cause**: Model not available in your region
- **Fix**: Try different region (us-west-2, eu-west-1)

### "Credentials expired"
- **Cause**: Using temporary credentials that expired
- **Fix**: Refresh credentials or use permanent IAM user

### "Invalid model ID"
- **Cause**: Wrong model ID format
- **Fix**: Check available models in Bedrock console

---

## Your Current Setup

Based on your `.env`:
- ✓ Model ID: `us.anthropic.claude-sonnet-4-20250514-v1:0` (Claude Sonnet 4)
- ✓ Region: `us-east-1`
- ✗ Credentials: Temporary (ASIA...) - **Need session token or permanent credentials**

**Next Step**: Choose Option 1 (add session token) or Option 2 (create permanent IAM user)
