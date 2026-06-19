"""
External MCP tools for the proposal agents.

Uses Tavily's *hosted* MCP server (nothing to run or build locally) to give the
Scope and Pricing agents live web search — so estimates are grounded in real
market data instead of guessed. Connects over Streamable HTTP by URL.

Setup: add a free Tavily API key to .env as TAVILY_API_KEY (https://tavily.com).
If the key is absent, get_research_tools() returns [] and the agents simply run
without search — the app keeps working.
"""
import os

from google.adk.tools.mcp_tool.mcp_toolset import (
    McpToolset,
    StreamableHTTPConnectionParams,
)

TAVILY_API_KEY = os.getenv("TAVILY_API_KEY", "").strip()

# Hosted Tavily MCP endpoint. The API key is passed as a query parameter.
TAVILY_MCP_URL = "https://mcp.tavily.com/mcp/?tavilyApiKey={key}"


def get_research_tools() -> list:
    """Return the Tavily research toolset, or [] if no API key is configured.

    Restricted to web search only (no extract/crawl) to keep latency low and
    avoid extra model round-trips in the multi-agent pipeline.
    """
    if not TAVILY_API_KEY:
        return []

    tavily = McpToolset(
        connection_params=StreamableHTTPConnectionParams(
            url=TAVILY_MCP_URL.format(key=TAVILY_API_KEY),
            timeout=30,
        ),
        # Only expose the search tool to the agents.
        tool_filter=["tavily_search"],
    )
    return [tavily]
