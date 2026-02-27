"""
AWS Bedrock AI Service for generating job-related content
"""
import json
import boto3
from typing import List, Dict, Any
from app.core.config import get_settings

settings = get_settings()


class BedrockAIService:
    """Service for interacting with AWS Bedrock Claude models"""
    
    def __init__(self):
        self.client = None
        self._initialize_client()
    
    def _initialize_client(self):
        """Initialize Bedrock client with credentials from settings"""
        try:
            if settings.aws_access_key_id and settings.aws_secret_access_key:
                # Check if we have session token (temporary credentials)
                if settings.aws_session_token and settings.aws_session_token.strip():
                    print("Using temporary AWS credentials with session token")
                    self.client = boto3.client(
                        service_name='bedrock-runtime',
                        region_name=settings.aws_bedrock_region,
                        aws_access_key_id=settings.aws_access_key_id,
                        aws_secret_access_key=settings.aws_secret_access_key,
                        aws_session_token=settings.aws_session_token
                    )
                else:
                    # Permanent credentials
                    print("Using permanent AWS credentials (IAM user)")
                    self.client = boto3.client(
                        service_name='bedrock-runtime',
                        region_name=settings.aws_bedrock_region,
                        aws_access_key_id=settings.aws_access_key_id,
                        aws_secret_access_key=settings.aws_secret_access_key
                    )
            else:
                # Use default credentials (IAM role, environment variables, etc.)
                print("Using default AWS credentials from environment")
                self.client = boto3.client(
                    service_name='bedrock-runtime',
                    region_name=settings.aws_bedrock_region
                )
            print(f"Bedrock client initialized with model: {settings.bedrock_model_id}")
        except Exception as e:
            print(f"Warning: Failed to initialize Bedrock client: {str(e)}")
            self.client = None
    
    def _invoke_claude(self, prompt: str, max_tokens: int = 2000, temperature: float = 0.7) -> str:
        """Invoke Claude model via Bedrock"""
        if not self.client:
            raise Exception("Bedrock client not initialized. Check AWS credentials.")
        
        try:
            # Prepare the request body for Claude 3.5 Sonnet using native format
            native_request = {
                "anthropic_version": "bedrock-2023-05-31",
                "max_tokens": max_tokens,
                "temperature": temperature,
                "messages": [
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text",
                                "text": prompt
                            }
                        ]
                    }
                ]
            }
            
            # Convert to JSON
            body = json.dumps(native_request)
            
            # Invoke the model
            response = self.client.invoke_model(
                modelId=settings.bedrock_model_id,
                body=body
            )
            
            # Parse the response
            response_body = json.loads(response['body'].read())
            
            # Extract the generated text
            if 'content' in response_body and len(response_body['content']) > 0:
                return response_body['content'][0]['text']
            else:
                raise Exception("No content in response")
                
        except Exception as e:
            print(f"Error invoking Bedrock: {str(e)}")
            raise Exception(f"Failed to generate content: {str(e)}")
    
    def generate_skills(self, job_data: Dict[str, Any]) -> List[str]:
        """
        Generate relevant skills based on job information
        
        Args:
            job_data: Dictionary containing job details like title, department, industry, etc.
        
        Returns:
            List of skill strings
        """
        prompt = f"""You are an expert technical recruiter with deep knowledge of job requirements across all industries. Generate HIGHLY SPECIFIC skills for this EXACT position.

═══════════════════════════════════════════════════════════
POSITION DETAILS
═══════════════════════════════════════════════════════════
Posting Title: {job_data.get('posting_title', 'N/A')}
Job Title: {job_data.get('job_title', 'N/A')}
Department: {job_data.get('department', 'N/A')}
Industry: {job_data.get('industry', 'N/A')}
Education: {job_data.get('education', 'N/A')}

═══════════════════════════════════════════════════════════
CRITICAL INSTRUCTIONS
═══════════════════════════════════════════════════════════

1. Generate 10-12 skills that are SPECIFIC to "{job_data.get('job_title', 'this role')}" in the "{job_data.get('industry', 'industry')}" industry
2. DO NOT use generic skills like "Communication" or "Teamwork" unless absolutely critical
3. Focus on TECHNICAL and SPECIALIZED skills for this exact role
4. Include tools, technologies, methodologies, and domain expertise
5. Match the education level: {job_data.get('education', 'appropriate level')}

EXAMPLES OF GOOD vs BAD SKILLS:

For "Software Engineer" in "Technology":
❌ BAD: Communication, Problem Solving, Teamwork
✅ GOOD: Python, React, AWS, Docker, REST APIs, Git, Agile/Scrum, CI/CD, PostgreSQL, Microservices

For "Marketing Manager" in "Retail":
❌ BAD: Leadership, Communication, Organization
✅ GOOD: Google Analytics, SEO/SEM, Social Media Marketing, Content Strategy, Marketing Automation, A/B Testing, CRM Software, Brand Management

For "Financial Analyst" in "Finance":
❌ BAD: Attention to Detail, Excel, Communication
✅ GOOD: Financial Modeling, Bloomberg Terminal, SQL, Python, Tableau, Risk Analysis, GAAP, Financial Forecasting, VBA, Power BI

For "Mechanical Engineer" in "Manufacturing":
❌ BAD: Problem Solving, Teamwork, CAD
✅ GOOD: SolidWorks, AutoCAD, ANSYS, GD&T, Lean Manufacturing, Six Sigma, FEA Analysis, CNC Programming, Materials Science, DFMEA

═══════════════════════════════════════════════════════════
YOUR TASK
═══════════════════════════════════════════════════════════

Now generate 10-12 SPECIFIC, TECHNICAL, ROLE-APPROPRIATE skills for:
- Position: {job_data.get('job_title', 'N/A')}
- Department: {job_data.get('department', 'N/A')}
- Industry: {job_data.get('industry', 'N/A')}

Think about:
- What software/tools does this role use daily?
- What technical knowledge is required?
- What methodologies or frameworks are standard?
- What domain-specific expertise is needed?
- What certifications or specialized knowledge matters?

OUTPUT FORMAT:
Return ONLY a comma-separated list. No explanations. No numbering. No categories.
Example: Python, FastAPI, MongoDB, Docker, AWS, REST APIs, Git, CI/CD, Microservices, Agile

Generate NOW:"""

        try:
            response = self._invoke_claude(prompt, max_tokens=500, temperature=0.8)
            # Parse the comma-separated skills
            skills = [skill.strip() for skill in response.split(',')]
            # Clean up any extra text and limit to reasonable number
            skills = [s for s in skills if s and len(s) < 50 and len(s) > 2][:12]
            
            # If we got generic skills, try to filter them out
            generic_skills = ['communication', 'teamwork', 'problem solving', 'leadership', 
                            'time management', 'organization', 'attention to detail']
            filtered_skills = [s for s in skills if s.lower() not in generic_skills]
            
            # If we filtered out too many, keep original
            if len(filtered_skills) >= 6:
                return filtered_skills
            return skills if skills else ["Communication", "Problem Solving", "Teamwork"]
        except Exception as e:
            print(f"Error generating skills: {str(e)}")
            # Return fallback generic skills
            return ["Communication", "Problem Solving", "Teamwork", "Time Management"]
    
    def generate_job_description(self, job_data: Dict[str, Any]) -> str:
        """
        Generate a comprehensive job description based on all job details
        
        Args:
            job_data: Dictionary containing all job details
        
        Returns:
            Formatted job description string
        """
        skills_str = ", ".join(job_data.get('skills', [])) if job_data.get('skills') else "To be determined"
        
        # Format salary information
        salary_info = "Competitive"
        if job_data.get('salary_min') and job_data.get('salary_max'):
            salary_info = f"{job_data.get('currency', 'USD')} {job_data.get('salary_min'):,} - {job_data.get('salary_max'):,} {job_data.get('salary_type', 'yearly')}"
        
        # Format location
        location_parts = [
            job_data.get('address', ''),
            job_data.get('city', ''),
            job_data.get('state_province', ''),
            job_data.get('postal_code', ''),
            job_data.get('country', '')
        ]
        location = ", ".join([part for part in location_parts if part])
        
        prompt = f"""You are an expert HR professional and technical recruiter. Create a comprehensive, professional, and engaging job description based on the following complete job information.

═══════════════════════════════════════════════════════════
JOB INFORMATION
═══════════════════════════════════════════════════════════

BASIC DETAILS:
• Posting Title: {job_data.get('posting_title', 'N/A')}
• Job Title: {job_data.get('job_title', 'N/A')}
• Department: {job_data.get('department', 'N/A')}
• Industry: {job_data.get('industry', 'N/A')}

POSITION DETAILS:
• Job Type: {job_data.get('job_type', 'N/A')}
• Work Mode: {job_data.get('work_mode', 'N/A')}
• Number of Openings: {job_data.get('number_of_vacancies', 'N/A')}
• Experience Level: {job_data.get('work_experience_level', 'N/A')}
• Education Required: {job_data.get('education', 'N/A')}

COMPENSATION:
• Salary Range: {salary_info}

LOCATION:
• Full Address: {location}
• Work Mode: {job_data.get('work_mode', 'N/A')}

REQUIRED SKILLS:
{skills_str}

═══════════════════════════════════════════════════════════
CRITICAL FORMATTING INSTRUCTIONS
═══════════════════════════════════════════════════════════

DO NOT USE:
- NO hashtags (#)
- NO asterisks (*) for bold
- NO markdown formatting
- NO special characters for formatting

USE PLAIN TEXT ONLY with these section headers:

About the Role
[2-3 sentences about the position]

Key Responsibilities
• [Responsibility 1]
• [Responsibility 2]
• [Responsibility 3]
• [Responsibility 4]
• [Responsibility 5]
• [Responsibility 6]

Required Qualifications
• Education: [education requirement]
• Experience: [experience requirement]
• Technical Skills: [list key skills]
• [Additional qualification]
• [Additional qualification]

Preferred Qualifications
• [Preferred qualification 1]
• [Preferred qualification 2]
• [Preferred qualification 3]

What We Offer
• Competitive compensation: {salary_info}
• Work arrangement: {job_data.get('work_mode', 'Flexible')}
• Professional development opportunities
• [Additional benefit]
• [Additional benefit]

Location & Work Mode
Location: {location}
Work Mode: {job_data.get('work_mode', 'Office-based')}

═══════════════════════════════════════════════════════════
EXAMPLE OF CORRECT FORMAT (PLAIN TEXT):
═══════════════════════════════════════════════════════════

About the Role
We are seeking a talented Software Engineer to join our Engineering team. This role will focus on building scalable web applications and contributing to our core product development.

Key Responsibilities
• Design and develop high-quality software solutions
• Collaborate with cross-functional teams to define and implement new features
• Write clean, maintainable, and well-documented code
• Participate in code reviews and provide constructive feedback
• Troubleshoot and debug applications
• Stay updated with emerging technologies and industry trends

Required Qualifications
• Education: Bachelor's degree in Computer Science or related field
• Experience: 3-5 years of professional software development experience
• Technical Skills: Python, React, AWS, Docker, REST APIs
• Strong problem-solving and analytical skills
• Excellent communication and teamwork abilities

[Continue with other sections...]

═══════════════════════════════════════════════════════════

NOW GENERATE THE JOB DESCRIPTION:
- Use PLAIN TEXT only
- Follow the exact format shown above
- Make it professional and engaging
- Tailor to {job_data.get('job_title', 'the role')} in {job_data.get('industry', 'the industry')}
- Be specific and avoid generic jargon"""

        try:
            response = self._invoke_claude(prompt, max_tokens=2500, temperature=0.7)
            # Clean up any remaining markdown formatting
            cleaned = response.strip()
            # Remove any stray markdown characters
            cleaned = cleaned.replace('**', '').replace('##', '').replace('###', '')
            return cleaned
        except Exception as e:
            print(f"Error generating job description: {str(e)}")
            # Return a basic template with all available information
            return f"""About the Role

We are seeking a talented {job_data.get('job_title', 'professional')} to join our {job_data.get('department', 'team')} in the {job_data.get('industry', 'industry')} sector. This is a {job_data.get('job_type', 'full-time')} position offering {job_data.get('work_mode', 'flexible')} work arrangements.

Key Responsibilities
• Lead and contribute to key projects and initiatives
• Collaborate with cross-functional teams to achieve objectives
• Apply technical expertise to solve complex problems
• Maintain high standards of quality and professionalism
• Drive continuous improvement and innovation

Required Qualifications
• Education: {job_data.get('education', 'Relevant degree')}
• Experience: {job_data.get('work_experience_level', 'Appropriate experience level')}
• Skills: {skills_str}

What We Offer
• Competitive Compensation: {salary_info}
• Work Mode: {job_data.get('work_mode', 'Flexible arrangements')}
• Professional development opportunities
• Collaborative work environment

Location
{location}
Work Mode: {job_data.get('work_mode', 'Office-based')}"""


# Singleton instance
_bedrock_service = None

def get_bedrock_service() -> BedrockAIService:
    """Get or create the Bedrock AI service instance"""
    global _bedrock_service
    if _bedrock_service is None:
        _bedrock_service = BedrockAIService()
    return _bedrock_service
