import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional
from jinja2 import Template

from app.core.config import get_settings

settings = get_settings()


class EmailService:
    """Email service for sending emails via SMTP"""

    @staticmethod
    def send_email(
        to_email: str | List[str],
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
    ) -> bool:
        """
        Send an email using SMTP
        
        Args:
            to_email: Recipient email address or list of addresses
            subject: Email subject
            html_content: HTML content of the email
            text_content: Plain text content (optional)
            
        Returns:
            bool: True if email sent successfully, False otherwise
        """
        if not settings.smtp_user or not settings.smtp_password:
            print(f"Email not configured. Would send to {to_email}: {subject}")
            return False

        try:
            # Create message
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = f"{settings.smtp_from_name} <{settings.smtp_from_email}>"
            msg["To"] = to_email if isinstance(to_email, str) else ", ".join(to_email)

            # Add text and HTML parts
            if text_content:
                part1 = MIMEText(text_content, "plain")
                msg.attach(part1)

            part2 = MIMEText(html_content, "html")
            msg.attach(part2)

            # Send email
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
                server.starttls()
                server.login(settings.smtp_user, settings.smtp_password)
                server.send_message(msg)

            return True
        except Exception as e:
            print(f"Failed to send email: {e}")
            return False

    @staticmethod
    def send_verification_email(to_email: str, code: str, first_name: str) -> bool:
        """Send email verification code"""
        subject = "Verify Your ComplexSpot Account"
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #4F46E5; color: white; padding: 20px; text-align: center; }}
                .content {{ padding: 30px; background-color: #f9fafb; }}
                .code {{ font-size: 32px; font-weight: bold; color: #4F46E5; text-align: center; 
                         padding: 20px; background-color: white; border-radius: 8px; margin: 20px 0; }}
                .footer {{ text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Welcome to ComplexSpot!</h1>
                </div>
                <div class="content">
                    <p>Hi {first_name},</p>
                    <p>Thank you for signing up! Please use the verification code below to verify your email address:</p>
                    <div class="code">{code}</div>
                    <p>This code will expire in 30 minutes.</p>
                    <p>If you didn't create an account, please ignore this email.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2024 ComplexSpot. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """
        return EmailService.send_email(to_email, subject, html_content)

    @staticmethod
    def send_password_reset_email(to_email: str, reset_link: str, first_name: str) -> bool:
        """Send password reset link"""
        subject = "Reset Your ComplexSpot Password"
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #4F46E5; color: white; padding: 20px; text-align: center; }}
                .content {{ padding: 30px; background-color: #f9fafb; }}
                .button {{ display: inline-block; padding: 12px 24px; background-color: #4F46E5; 
                          color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }}
                .footer {{ text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Password Reset Request</h1>
                </div>
                <div class="content">
                    <p>Hi {first_name},</p>
                    <p>We received a request to reset your password. Click the button below to create a new password:</p>
                    <div style="text-align: center;">
                        <a href="{reset_link}" class="button">Reset Password</a>
                    </div>
                    <p>This link will expire in 1 hour.</p>
                    <p>If you didn't request a password reset, please ignore this email.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2024 ComplexSpot. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """
        return EmailService.send_email(to_email, subject, html_content)

    @staticmethod
    def send_task_assignment_email(
        to_email: str, assignee_name: str, task_title: str, due_date: Optional[str] = None
    ) -> bool:
        """Send task assignment notification"""
        subject = f"New Task Assigned: {task_title}"
        due_date_text = f"<p><strong>Due Date:</strong> {due_date}</p>" if due_date else ""
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #4F46E5; color: white; padding: 20px; text-align: center; }}
                .content {{ padding: 30px; background-color: #f9fafb; }}
                .footer {{ text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>New Task Assigned</h1>
                </div>
                <div class="content">
                    <p>Hi {assignee_name},</p>
                    <p>A new task has been assigned to you:</p>
                    <p><strong>Task:</strong> {task_title}</p>
                    {due_date_text}
                    <p>Please log in to ComplexSpot to view the details and start working on it.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2024 ComplexSpot. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """
        return EmailService.send_email(to_email, subject, html_content)

    @staticmethod
    def send_team_invitation_email(
        to_email: str, org_name: str, inviter_name: str, role: str, invitation_link: str
    ) -> bool:
        """Send team member invitation"""
        subject = f"You've been invited to join {org_name} on ComplexSpot"
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #4F46E5; color: white; padding: 20px; text-align: center; }}
                .content {{ padding: 30px; background-color: #f9fafb; }}
                .button {{ display: inline-block; padding: 12px 24px; background-color: #4F46E5; 
                          color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }}
                .footer {{ text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Team Invitation</h1>
                </div>
                <div class="content">
                    <p>Hi there,</p>
                    <p>{inviter_name} has invited you to join <strong>{org_name}</strong> on ComplexSpot as a <strong>{role}</strong>.</p>
                    <div style="text-align: center;">
                        <a href="{invitation_link}" class="button">Accept Invitation</a>
                    </div>
                    <p>Click the button above to accept the invitation and get started!</p>
                </div>
                <div class="footer">
                    <p>&copy; 2024 ComplexSpot. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """
        return EmailService.send_email(to_email, subject, html_content)
