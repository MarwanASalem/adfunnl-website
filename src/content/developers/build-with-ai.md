---
title: Building with an AI assistant
summary: Connect Claude or ChatGPT to your developer account, or give a coding assistant
  these docs.
group: Guides
order: 3
---

## Connect it to your account

An assistant connected to the developer portal can make your apps, read these docs, write starter code and try calls on your [sample data](/developers/sample-data). The server's address is:

```text
https://api.adfunnl.com/developers/mcp
```

In Claude Code, run this, then `/mcp` to sign in:

```bash
claude mcp add --transport http adfunnl-developers https://api.adfunnl.com/developers/mcp
```

The **Apps** page of the [developer portal](https://app.adfunnl.com/developers) has the steps for Claude and ChatGPT. Then ask, for example: "Make an app that reads my brands and give me the starter code."

| It can | It can't |
|---|---|
| Make apps, and change their name, addresses and permissions after you confirm, if you may | Delete an app |
| Give starter code with your client id in it | See, make or stop a secret |
| Try calls on your sample data, if you may connect apps | Reach any customer's data |
| Show an app's usage and find a failed call by its `request_id` | Send an app in for [review](/developers/getting-approved) |

An app made from a chat has no secret yet. You make it on the app's **Keys** page. You see and disconnect the assistants on the portal's **Account** page.

## Or give it the docs

Every page here also exists as plain text, so an assistant reads what you read.

- **One page:** add `.md` to its address, like `https://www.adfunnl.com/developers/connecting.md`, or use **Copy page** at the top.
- **All of it:** [llms-full.txt](https://www.adfunnl.com/developers/llms-full.txt) has every page in one file. [llms.txt](https://www.adfunnl.com/developers/llms.txt) is the list of pages.
- **The definition:** [openapi.yaml](https://www.adfunnl.com/developers/openapi.yaml) describes every call, field and error for tools that read OpenAPI.

A prompt to start with:

```text
Read https://www.adfunnl.com/developers/llms-full.txt first.
Build a server that connects to the AdFunnl API with OAuth and PKCE, stores the
newest refresh token, refreshes from one place only, and lists my brands.
Read the client id and secret from environment variables. Never print them.
```

## Keep your secret out of the chat

Don't paste a client secret or a token into a conversation: it stays in its history. Put them in environment variables and let the assistant write code that reads those. If one was pasted, make a new secret on the app's **Keys** page and stop the old one.
