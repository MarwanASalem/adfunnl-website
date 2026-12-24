---
title: Building with an AI assistant
summary: How to give Claude, ChatGPT or a coding assistant these docs.
group: Guides
order: 3
---

Every page here also exists as plain text, so an assistant reads what you read.

- **One page:** add `.md` to its address, like `https://www.adfunnl.com/developers/connecting.md`, or use **Copy page** at the top.
- **All of it:** [llms-full.txt](https://www.adfunnl.com/developers/llms-full.txt) has every page in one file. [llms.txt](https://www.adfunnl.com/developers/llms.txt) is the list of pages.
- **The definition:** [openapi.yaml](https://www.adfunnl.com/developers/openapi.yaml) describes every call, field and error for tools that read OpenAPI.

## A prompt to start with

```text
Read https://www.adfunnl.com/developers/llms-full.txt first.
Build a server that connects to the AdFunnl API with OAuth and PKCE, stores the
newest refresh token, refreshes from one place only, and lists my brands.
Read the client id and secret from environment variables. Never print them.
```

## Keep your secret out of the chat

Don't paste a client secret or a token into a conversation: it stays in its history. Put them in environment variables and let the assistant write code that reads those. If one was pasted, make a new secret on the app's **Keys** page and stop the old one.
