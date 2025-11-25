
# Smart Business Profit Analysis & Decision Agent

This project is a CLI-based AI agent that helps businesses analyze their product portfolio and make data-driven decisions.

## How to Run

1.  **Install Dependencies:**
    Make sure you have `uv` installed. Then, run the following command to install the required packages:
    ```bash
    uv pip install -r requirements.txt
    ```

2.  **Start the Backend:**
    Open a terminal and run the following command to start the FastAPI server:
    ```bash
    uvicorn app.main:app --reload
    ```
    The backend will be available at `http://127.0.0.1:8000`.

3.  **Run the Agent:**
    Open another terminal and run the following command to start the agent's CLI:
    ```bash
    python agent.py
    ```

4.  **Follow the Prompts:**
    The agent will guide you through the process of entering your business and product data. Once the analysis is complete, it will provide you with a summary and a link to download the full PDF report.
