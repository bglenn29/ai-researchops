import anthropic
from dotenv import load_dotenv

load_dotenv()

client = anthropic.Anthropic()

tools = [
    {
        "name": "nmap_scan",
        "description": "Run a network scan on a target IP or hostname to check open ports and services",
        "input_schema": {
            "type": "object",
            "properties": {
                "target": {
                    "type": "string",
                    "description": "IP address or hostname to scan"
                },
                "scan_type": {
                    "type": "string",
                    "enum": ["basic", "port", "os"],
                    "description": "Type of scan to run"
                }
            },
            "required": ["target"]
        }
    }
]

def run_security_analysis(request: str) -> dict:
    response = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=1024,
        tools=tools,
        messages=[{
            "role": "user",
            "content": f"You are a security analysis assistant. The user wants to: {request}. Use the available tools to help them."
        }]
    )

    for block in response.content:
        if block.type == "tool_use":
            return {
                "action": f"Claude selected tool: {block.name}",
                "parameters": block.input,
                "explanation": "Claude analyzed the request and determined this security scan is appropriate."
            }

    return {
        "action": "analysis_complete",
        "explanation": response.content[0].text
    }
