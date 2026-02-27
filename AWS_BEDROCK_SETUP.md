# AWS Bedrock AI Integration Setup Guide

## Overview

This guide explains how to set up AWS Bedrock with Claude 3.5 Sonnet for AI-powered features in EasyHire ATS:
- **Generate Skills**: Automatically suggest relevant skills based on job details
- **Generate Job Description**: Create comprehensive job descriptions from job information

---

## Prerequisites

1. **AWS Account** with Bedrock access
2. **IAM User** with Bedrock permissions
3. **Claude 3.5 Sonnet model** access enabled in your AWS region

---

## Step 1: Enable AWS Bedrock Access

### 1.1 Sign in to AWS Console
- Go to [AWS Console](https://console.aws.amazon.com/)
- Navigate to **AWS Bedrock** service

### 1.2 Request Model Access
1. In Bedrock console, go to **Model access** (left sidebar)
2. Click **Manage model access** or **Request model access**
3. Find **Anthropic** section
4. Enable **Claude 3.5 Sonnet v2** (model ID: `anthropic.claude-3-5-sonnet-20241022-v2:0`)
5. Click **Request model access** or **Save changes**
6. Wait for approval (usually instant for most accounts)

### 1.3 Verify Model Access
- Check that the model status shows **Access granted** (green checkmark)

---

## Step 2: Create IAM User with Bedrock Permissions

### 2.1 Create IAM User
1. Go to **IAM** service in AWS Console
2. Click **Users** → **Add users**
3. Enter username (e.g., `easyhire-bedrock-user`)
4. Select **Access key - Programmatic access**
5. Click **Next: Permissions**

### 2.2 Attach Bedrock Policy
1. Click **Attach existing policies directly**
2. Search for and select **AmazonBedrockFullAccess**
   - Or create a custom policy with minimal permissions:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": [
           "bedrock:InvokeModel",
           "bedrock:InvokeModelWithResponseStream"
         ],
         "Resource": "arn:aws:bedrock:*::foundation-model/anthropic.claude-3-5-sonnet-20241022-v2:0"
       }
     ]
   }
   ```
3. Click **Next: Tags** (optional)
4. Click **Next: Review**
5. Click **Create user**

### 2.3 Save Credentials
1. **IMPORTANT**: Copy and save the credentials:
   - **Access Key ID**: `AKIA...`
   - **Secret Access Key**: `wJalr...` (only shown once!)
2. Store these securely - you'll need them for the `.env` file

---

## Step 3: Configure Backend

### 3.1 Update `.env` File

Edit `backend/.env` and add your AWS credentials:

```env
# AWS Bedrock Configuration (for AI features)
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
AWS_BEDROCK_REGION=us-east-1
BEDROCK_MODEL_ID=anthropic.claude-3-5-sonnet-20241022-v2:0
```

**Important Notes:**
- Replace `AKIAIOSFODNN7EXAMPLE` with your actual Access Key ID
- Replace `wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY` with your actual Secret Access Key
- Change `AWS_BEDROCK_REGION` if you're using a different region
- Supported regions: `us-east-1`, `us-west-2`, `eu-west-1`, `ap-southeast-1`, etc.

### 3.2 Install Dependencies

Make sure boto3 is installed (already in requirements.txt):

```bash
cd backend
pip install boto3
```

### 3.3 Restart Backend Server

```bash
cd backend
uvicorn app.main:app --reload
```

---

## Step 4: Test the Integration

### 4.1 Test from Frontend

1. Start the frontend:
   ```bash
   cd frontend
   npm run dev
   ```

2. Navigate to **Create Job** page
3. Fill in the required fields:
   - Job Title
   - Department
   - Industry
   - Location details

4. Click **Generate Skills** button
   - Should generate 8-12 relevant skills
   - Loading indicator shows "Generating..."

5. Click **Generate Job Description** button
   - Should create a comprehensive job description
   - Uses all filled fields for context

### 4.2 Test from API (Optional)

Using curl or Postman:

```bash
# Generate Skills
curl -X POST http://localhost:8000/api/v1/ai/generate-skills \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "job_title": "Senior Software Engineer",
    "department": "Engineering",
    "industry": "Technology",
    "job_type": "full time",
    "work_experience_level": "senior level",
    "education": "Bachelor in Computer Science"
  }'

# Generate Job Description
curl -X POST http://localhost:8000/api/v1/ai/generate-job-description \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "posting_title": "Senior Software Engineer",
    "job_title": "Software Engineer",
    "department": "Engineering",
    "industry": "Technology",
    "job_type": "full time",
    "work_mode": "Hybrid",
    "number_of_vacancies": 2,
    "city": "San Francisco",
    "state_province": "California",
    "country": "USA",
    "skills": ["Python", "FastAPI", "React"],
    "salary_min": 120000,
    "salary_max": 180000,
    "salary_type": "yearly",
    "currency": "USD"
  }'
```

---

## Troubleshooting

### Error: "Bedrock client not initialized"
- **Cause**: AWS credentials not set or invalid
- **Solution**: 
  1. Check `.env` file has correct credentials
  2. Verify credentials are not expired
  3. Restart backend server

### Error: "Access denied" or "403 Forbidden"
- **Cause**: IAM user doesn't have Bedrock permissions
- **Solution**: 
  1. Check IAM policy includes `bedrock:InvokeModel`
  2. Verify model access is granted in Bedrock console

### Error: "Model not found" or "ValidationException"
- **Cause**: Model not available in your region or model ID incorrect
- **Solution**: 
  1. Check model access in Bedrock console
  2. Verify `BEDROCK_MODEL_ID` in `.env`
  3. Try a different region (e.g., `us-west-2`)

### Error: "Rate limit exceeded"
- **Cause**: Too many requests to Bedrock
- **Solution**: 
  1. Wait a few seconds and try again
  2. Consider implementing rate limiting in production

### Skills/Description Not Generating
- **Cause**: Missing required fields
- **Solution**: 
  1. Fill in Job Title, Department, Industry first
  2. Check browser console for error messages
  3. Check backend logs for detailed errors

---

## Cost Considerations

### AWS Bedrock Pricing (as of 2024)

**Claude 3.5 Sonnet v2:**
- Input: ~$3 per million tokens
- Output: ~$15 per million tokens

**Estimated Costs:**
- Generate Skills: ~$0.001 per request (very low)
- Generate Job Description: ~$0.005 per request (low)
- 1000 job postings: ~$6 total

**Tips to Minimize Costs:**
1. Cache generated content when possible
2. Set up AWS Budget alerts
3. Monitor usage in AWS Cost Explorer
4. Consider using Claude 3 Haiku for lower costs (if acceptable quality)

---

## Security Best Practices

1. **Never commit credentials to Git**
   - `.env` is in `.gitignore`
   - Use environment variables in production

2. **Use IAM roles in production**
   - For EC2/ECS: Use instance roles
   - For Lambda: Use execution roles
   - Avoid hardcoded credentials

3. **Rotate credentials regularly**
   - Change access keys every 90 days
   - Use AWS Secrets Manager for production

4. **Limit IAM permissions**
   - Use least privilege principle
   - Only grant `bedrock:InvokeModel` permission
   - Restrict to specific model ARNs

5. **Monitor usage**
   - Set up CloudWatch alarms
   - Track API calls and costs
   - Review CloudTrail logs

---

## Production Deployment

### Using IAM Roles (Recommended)

Instead of access keys, use IAM roles:

1. **For EC2/ECS:**
   ```python
   # No credentials needed in code
   # boto3 automatically uses instance role
   self.client = boto3.client(
       service_name='bedrock-runtime',
       region_name=settings.aws_bedrock_region
   )
   ```

2. **For Lambda:**
   - Attach Bedrock policy to Lambda execution role
   - No credentials in environment variables

3. **Update config.py:**
   ```python
   # Remove or leave empty for IAM role usage
   aws_access_key_id: str = ""
   aws_secret_access_key: str = ""
   ```

### Environment Variables

Set in your deployment platform:
- **Heroku**: `heroku config:set AWS_BEDROCK_REGION=us-east-1`
- **AWS ECS**: Define in task definition
- **Docker**: Pass via `-e` flag or docker-compose

---

## Alternative: Using AWS CLI Credentials

If you have AWS CLI configured locally:

```bash
# Configure AWS CLI
aws configure

# Enter your credentials when prompted
AWS Access Key ID: YOUR_ACCESS_KEY
AWS Secret Access Key: YOUR_SECRET_KEY
Default region name: us-east-1
Default output format: json
```

Then boto3 will automatically use these credentials (no need to set in `.env`).

---

## Support

For issues:
1. Check backend logs: `backend/` terminal output
2. Check frontend console: Browser DevTools → Console
3. Review AWS CloudWatch logs
4. Check AWS Bedrock service health

For AWS Bedrock documentation:
- [AWS Bedrock User Guide](https://docs.aws.amazon.com/bedrock/)
- [Claude API Reference](https://docs.anthropic.com/claude/reference/)

---

## Summary

✅ **Setup Complete When:**
- AWS Bedrock model access granted
- IAM user created with Bedrock permissions
- Credentials added to `.env` file
- Backend server restarted
- "Generate Skills" button works
- "Generate Job Description" button works

🎉 **You're ready to use AI-powered job creation!**
