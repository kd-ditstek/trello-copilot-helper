
# Trello Copilot Helper

Trello Copilot Helper is a VS Code extension that connects your Trello board with GitHub Copilot, enabling your development team to generate code, plans, and implementation details directly from Trello tickets.

## What does it do?

Your dev team can use prompts like:

> ticket number 1234 create plan based on the ticket and generate the code based on that prompt

The extension will:

1. Fetch the Trello ticket (card) details and checklist by ticket number (card ID).
2. Create a Markdown file in your workspace with the ticket's title, description, and checklist.
3. Add a Copilot prompt template to guide code generation based on the ticket.
4. Open the file in the editor, ready for Copilot to use as context.

## Features

- Fetch Trello ticket details by card ID
- Automatically generate a Markdown plan with ticket info and checklist
- Prepares Copilot instructions for code generation (backend, API, validation, DB schema, unit tests, etc.)
- Seamless workflow for dev teams using VS Code + Copilot + Trello

## Usage

1. Open the command palette (Ctrl+Shift+P) and run `Fetch Trello Ticket`.
2. Enter the Trello card ID (ticket number).
3. The extension fetches the ticket, creates a Markdown file, and opens it in the editor.
4. Use Copilot to generate code, plans, or implementation based on the ticket content and instructions.

## Requirements

- Trello API key and token (configured in the extension source for now)
- Access to your Trello board and card IDs
- VS Code with Copilot enabled

## Extension Settings

Currently, there are no user-configurable settings. Trello API credentials are set in the extension source code.

## Known Issues

- Trello API credentials are hardcoded (should be moved to settings for production)
- Only supports fetching by card ID (not by ticket name or search)
- No error details if Trello API fails

## Release Notes

### 0.0.1

Initial release: fetch Trello ticket, generate Markdown, Copilot prompt template.

## Features

Describe specific features of your extension including screenshots of your extension in action. Image paths are relative to this README file.

For example if there is an image subfolder under your extension project workspace:

\!\[feature X\]\(images/feature-x.png\)

> Tip: Many popular extensions utilize animations. This is an excellent way to show off your extension! We recommend short, focused animations that are easy to follow.

## Requirements

If you have any requirements or dependencies, add a section describing those and how to install and configure them.

## Extension Settings

Include if your extension adds any VS Code settings through the `contributes.configuration` extension point.

For example:

This extension contributes the following settings:

* `myExtension.enable`: Enable/disable this extension.
* `myExtension.thing`: Set to `blah` to do something.

## Known Issues

Calling out known issues can help limit users opening duplicate issues against your extension.

## Release Notes

Users appreciate release notes as you update your extension.

### 1.0.0

Initial release of ...

### 1.0.1

Fixed issue #.

### 1.1.0

Added features X, Y, and Z.

---

## Following extension guidelines

Ensure that you've read through the extensions guidelines and follow the best practices for creating your extension.

* [Extension Guidelines](https://code.visualstudio.com/api/references/extension-guidelines)

## Working with Markdown

You can author your README using Visual Studio Code. Here are some useful editor keyboard shortcuts:

* Split the editor (`Cmd+\` on macOS or `Ctrl+\` on Windows and Linux).
* Toggle preview (`Shift+Cmd+V` on macOS or `Shift+Ctrl+V` on Windows and Linux).
* Press `Ctrl+Space` (Windows, Linux, macOS) to see a list of Markdown snippets.

## For more information

* [Visual Studio Code's Markdown Support](http://code.visualstudio.com/docs/languages/markdown)
* [Markdown Syntax Reference](https://help.github.com/articles/markdown-basics/)

**Enjoy!**
