
# main.py
from dotenv import load_dotenv
load_dotenv()

import os
import asyncio
import http.server
import socketserver
import threading
from typing import List, Optional

from fastapi import FastAPI
from fastapi.responses import FileResponse  # 👈 Added for file download
from pydantic import BaseModel
import uvicorn

from agents import Agent, AsyncOpenAI, OpenAIChatCompletionsModel, Runner, RunConfig
import logging
import agentops

# ------------------ AgentOps tracing init ------------------
logging.getLogger("agentops").disabled = True
logging.getLogger("agentops.client").disabled = True
logging.getLogger("agentops.instrumentation").disabled = True

OPS_API_KEY = os.getenv("OPS_API_KEY")
agentops.init(OPS_API_KEY)

# ================================================================
# FastAPI App and Global Variables
# ================================================================

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

@app.get("/")
async def root():
    return {"message": "Business Advisor Agent API is running."}


# ------------------ QUERY MODEL FIX ------------------
class Query(BaseModel):
    text: str
    detail: Optional[str] = None
    season: Optional[str] = None

# These will be initialized at startup
business_advisor_agent: Optional[Agent] = None
run_config: Optional[RunConfig] = None
conversation_memory: List[str] = []


# ================================================================
# SAFE ERROR HANDLING HELPERS
# ================================================================

async def safe_runner(agent, full_input, run_config):
    """Safe wrapper for Runner.run()"""
    try:
        return await Runner.run(
            starting_agent=agent,
            input=full_input,
            run_config=run_config
        )
    except Exception as e:
        print(f"❌ AI Model Error: {e}")
        return None


def safe_create_report(filename, memory):
    try:
        create_html_report(filename, memory)
        return True
    except Exception as e:
        print(f"❌ Report Generation Failed: {e}")
        return False

# ------------------ Business guard ------------------
def business_guard(text: str) -> bool:
    text_lower = text.lower()

    if any(char.isdigit() for char in text_lower):
        return True

    business_keywords = [
        "business", "karobar", "startup", "brand", "marketing", "sale", "profit",
        "loss", "earning", "income", "investment", "shop", "store", "product",
        "service", "idea", "analysis", "market", "strategy", "planning", "budget",
        "customers", "advertising", "online", "ecommerce", "setup", "cost", "risk",
        "trend", "karobari", "tijarat", "munafa", "sarmaya", "bazaar", "price", "demand"
    ]
    if any(w in text_lower for w in business_keywords):
        return True

    non_business_keywords = ["hi", "hello", "funny", "game", "random", "sex", "weather"]
    if any(w in text_lower for w in non_business_keywords):
        return False

    return True


# ------------------ HTML REPORT FUNCTION ------------------
def create_html_report(filename: str, conversation_history: List[str]) -> None:
    html_content = """
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Business Session Report</title>
        <style>
            body { font-family: Arial; padding: 20px; line-height: 1.6; }
            h2 { margin-top: 20px; }
            .block { background: #f9f9f9; padding: 12px; border-radius: 6px; margin-bottom: 12px; white-space: pre-wrap; }
            .user { border-left: 4px solid #2b8; padding-left: 8px; }
            .agent { border-left: 4px solid #48a; padding-left: 8px; background: #f4f8ff; }
        </style>
    </head>
    <body>
        <h1>Business Session Report</h1>
        <div class="meta">Generated locally.</div>
    """

    for line in conversation_history:
        if line.startswith("User:"):
            html_content += f"<h2>User</h2><div class='block user'>{line[6:]}</div>"
        elif line.startswith("Agent:"):
            html_content += f"<h2>Agent</h2><div class='block agent'>{line[7:]}</div>"
        else:
            html_content += f"<div class='block'>{line}</div>"

    html_content += "</body></html>"

    with open(filename, "w", encoding="utf-8") as f:
        f.write(html_content)

    print(f"✔ HTML Report Generated: {filename}")


# ------------------ Keywords ------------------
SEASON_KEYWORDS = [
    "juice", "ice cream", "shakes", "soup", "chai", "heater", "cooler",
    "jackets", "blanket", "winter", "sardi", "garmi", "barsaat", "fruit", "vegetable"
]

LOSS_KEYWORDS = ["loss", "nuksan", "nuqsan", "sales down", "profit zero", "business down", "loss ho raha"]

IDEA_ACCEPT_PHRASES = ["good idea", "idea liked", "okay idea", "i like this idea", "yes this idea"]

REPORT_TRIGGERS = ["report", "summary", "file", "html", "report do", "report banao", "business report"]

# ------------------ Helper functions ------------------
def needs_loss_flow(text: str) -> bool:
    return any(k in text.lower() for k in LOSS_KEYWORDS)

def needs_season_flow(text: str) -> bool:
    return any(k in text.lower() for k in SEASON_KEYWORDS)


# ------------------ Agent Setup ------------------
def setup_agent():
    global business_advisor_agent, run_config
    try:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            print("❌ Missing GEMINI_API_KEY in .env")
            return

        external_client = AsyncOpenAI(
            api_key=api_key,
            base_url="https://generativelanguage.googleapis.com/v1beta/openai/"
        )

        model = OpenAIChatCompletionsModel(
            model="gemini-2.0-flash",
            openai_client=external_client
        )

        run_config = RunConfig(
            model=model,
            model_provider=external_client,
            tracing_disabled=False
        )

        business_advisor_agent = Agent(
            name="Business Advisor",
            instructions="""
You are a master business consultant. Reply in the same language as user user jis zaban me bt kre os zaban me jawab dena.
For each business idea:
- Give FULL actionable details: concept, startup cost, step-by-step setup.
- Marketing guide: Local + Online (WhatsApp, TikTok, FB/IG, YouTube, area branding, pricing, customer acquisition).
- Suggest timeline, reminders, KPI tracking for tasks.
- Provide competitor research steps & demand estimation.
- Financial breakdown & ROI estimate logic.
- 30-Day action plan, risks, SWOT, profit estimate.
- If live/current data required and unknown → politely tell user to check Google/YouTube.
- If input unclear → ask for clarification politely.
- Reject illegal/fraudulent requests.
- Always collect missing info (budget, location, timeframe, target customers, skills) before giving full plan.
- If user question is NOT business-related → politely say: "Your question is not business-related. Please provide a business-related question or clarify it."
""",
            model=model
        )
        print("✨ Business Advisor Agent is ready 🚀")

    except Exception as e:
        print(f"❌ Critical Error during agent setup: {e}")


@app.on_event("startup")
async def startup_event():
    setup_agent()


# ------------------ CHAT ENDPOINT ------------------
@app.post("/chat")
async def chat_agent(query: Query):
    global conversation_memory
    
    user_input = query.text.strip()
    if not user_input:
        return {"response": "Input cannot be empty."}

    # Ensure agent is ready
    if not business_advisor_agent or not run_config:
        return {"response": "Agent is not initialized. Please check server logs."}
    
    # Log the user input
    print(f"User: {user_input}")

    # ------------------ REPORT ------------------
    if any(k in user_input.lower() for k in REPORT_TRIGGERS):
        if not conversation_memory:
            return {"response": "No conversation available for report."}

        report_file = "business_session_report.html"
        if safe_create_report(report_file, conversation_memory):
            # ✅ Return file for browser download
            if os.path.exists(report_file):
                return FileResponse(
                    path=report_file,
                    media_type="text/html",
                    filename="business_report.html"
                )
            else:
                return {"response": "Report generated but file not found."}
        else:
            return {"response": "Failed to create report."}

    # ------------------ IDEA ACCEPTANCE ------------------
    if any(p in user_input.lower() for p in IDEA_ACCEPT_PHRASES):
        report_file = "business_session_report.html"
        if safe_create_report(report_file, conversation_memory):
            if os.path.exists(report_file):
                return FileResponse(
                    path=report_file,
                    media_type="text/html",
                    filename="business_report.html"
                )
            else:
                return {"response": "Report generated but file not found."}
        else:
            return {"response": "Noted. But failed to create a report."}

    # ------------------ LOSS FLOW ------------------
    if needs_loss_flow(user_input):
        conversation_memory.append(f"User: {user_input}")
        
        loss_detail = query.detail
        if loss_detail:
            conversation_memory.append(f"User: Loss details: {loss_detail}")
            mem = "\n".join(conversation_memory[-10:])
            prompt = f"{mem}\nUser requested a 'Zero to Hero' recovery plan."
        else:
            mem = "\n".join(conversation_memory[-10:])
            prompt = f"{mem}\nUser mentioned a loss, ask for details before providing a plan."

        result = await safe_runner(business_advisor_agent, prompt, run_config)
        if result:
            response_text = getattr(result, 'output_text', str(result))
            conversation_memory.append(f"Agent: {response_text}")
            return {"response": response_text}
        else:
            return {"response": "Agent failed to process the loss-related query."}

    # ------------------ SEASON FLOW ------------------
    full_input = user_input
    if needs_season_flow(user_input):
        season_words = ["winter", "summer", "monsoon", "normal", "sardi", "garmi", "barsaat"]
        if not any(w in user_input.lower() for w in season_words):
            season = query.season
            if season:
                conversation_memory.append(f"User: Season: {season}")
                full_input += f"\nSeason: {season}"
            else:
                return {"response": "Which season is currently in your area — winter, summer, monsoon or normal? Please include it in your next message."}

    # ------------------ BUSINESS GUARD ------------------
    if not business_guard(user_input):
        refusal = "Your question is not business-related. Please provide a business-related question."
        print("Agent:", refusal)
        conversation_memory.append(f"User: {user_input}")
        conversation_memory.append(f"Agent: {refusal}")
        return {"response": refusal}

    # ------------------ NORMAL RUN ------------------
    memory_text = "\n".join(conversation_memory[-10:])
    final_input = f"{memory_text}\nUser: {full_input}"

    result = await safe_runner(business_advisor_agent, final_input, run_config)

    if result:
        response_text = getattr(result, 'output_text', str(result))
        conversation_memory.append(f"User: {user_input}")
        conversation_memory.append(f"Agent: {response_text}")
        return {"response": response_text}
    else:
        return {"response": "Agent failed to generate a response."}


if __name__ == "__main__":
    print("Starting FastAPI server...")
    uvicorn.run(app, host="0.0.0.0", port=8000)
#uvicorn main:app --reload