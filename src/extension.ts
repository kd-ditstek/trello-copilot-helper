import * as vscode from 'vscode';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const TRELLO_API_KEY = '4fcbf9331a6046f9b2e0f47474aa723f';
const TRELLO_TOKEN = 'ATTA407a8f1abb3575680122c0fda107bc3d95216e51e03275f2db4e424b410699c79F92DB06';

export function activate(context: vscode.ExtensionContext) {

    let disposable = vscode.commands.registerCommand('trello.fetchTicket', async () => {


        const input = await vscode.window.showInputBox({
            prompt: 'Enter Trello Card ID or Card URL'
        });

        if (!input) {
            vscode.window.showErrorMessage('Ticket ID or URL is required');
            return;
        }

        // Extract card ID from input (ID or URL)
        let ticketId = input.trim();
        // If input is a URL, extract the card ID
        const urlMatch = ticketId.match(/trello.com\/c\/([a-zA-Z0-9]+)/);
        if (urlMatch && urlMatch[1]) {
            ticketId = urlMatch[1];
        }
        // Validate card ID format (alphanumeric, 8+ chars)
        if (!/^[a-zA-Z0-9]{8,}$/.test(ticketId)) {
            vscode.window.showErrorMessage('Invalid Trello Card ID or URL');
            return;
        }

        try {
            // Fetch Trello Card
            const response = await axios.get(
                `https://api.trello.com/1/cards/${ticketId}`,
                {
                    params: {
                        key: TRELLO_API_KEY,
                        token: TRELLO_TOKEN
                    }
                }
            );

            const card = response.data;

            // Fetch Checklist
            const checklistRes = await axios.get(
                `https://api.trello.com/1/cards/${ticketId}/checklists`,
                {
                    params: {
                        key: TRELLO_API_KEY,
                        token: TRELLO_TOKEN
                    }
                }
            );

            const checklists = checklistRes.data;

            // Fetch Comments
            let commentsContent = '';
            try {
                const commentsRes = await axios.get(
                    `https://api.trello.com/1/cards/${ticketId}/actions`,
                    {
                        params: {
                            filter: 'commentCard',
                            key: TRELLO_API_KEY,
                            token: TRELLO_TOKEN
                        }
                    }
                );
                const comments = commentsRes.data;
                if (Array.isArray(comments) && comments.length > 0) {
                    commentsContent += '\n## Ticket Comments\n';
                    comments.forEach((comment: any) => {
                        const author = comment.memberCreator?.fullName || comment.memberCreator?.username || 'Unknown';
                        const date = comment.date ? new Date(comment.date).toLocaleString() : '';
                        commentsContent += `- **${author}** (${date}): ${comment.data?.text || ''}\n`;
                    });
                }
            } catch (err) {
                // Ignore comment fetch errors, just skip comments
            }

            // Read .agent or .cursor file from workspace root if exists
            let agentInstructions = '';
            const workspaceFolders = vscode.workspace.workspaceFolders;
            let agentFilePath = '';
            if (workspaceFolders) {
                const root = workspaceFolders[0].uri.fsPath;
                const agentPath = path.join(root, '.agent');
                const cursorPath = path.join(root, '.cursor');
                if (fs.existsSync(agentPath)) {
                    agentFilePath = agentPath;
                } else if (fs.existsSync(cursorPath)) {
                    agentFilePath = cursorPath;
                }
                if (agentFilePath) {
                    try {
                        const agentContent = fs.readFileSync(agentFilePath, 'utf8');
                        agentInstructions = `\n## Agent Instructions\n\n${agentContent}\n`;
                    } catch (err) {
                        // Ignore agent file read errors
                    }
                }
            }
            let checklistContent = '';
            checklists.forEach((list: any) => {
                checklistContent += `\n## ${list.name}\n`;
                list.checkItems.forEach((item: any) => {
                    checklistContent += `- [ ] ${item.name}\n`;
                });
            });

            // Create tickets folder
            if (!workspaceFolders) {
                vscode.window.showErrorMessage('Open a workspace first');
                return;
            }

            const folderPath = path.join(workspaceFolders[0].uri.fsPath, 'tickets');
            if (!fs.existsSync(folderPath)) {
                fs.mkdirSync(folderPath);
            }

            const filePath = path.join(folderPath, `${ticketId}.md`);

            const content = `
# Ticket ${ticketId}

## Title
${card.name}

## Description
${card.desc}

${checklistContent}
${commentsContent}
${agentInstructions}
---

## Copilot Instructions

> **IMPORTANT:**
> This project uses AI agent rules defined in the .agent or .cursor file at the workspace root. You MUST read and follow all rules and instructions from these files during development, code generation, and review. These rules are mandatory for all contributors and Copilot.

You are a senior software engineer (or frontend engineer, as appropriate).

Based on this ticket, complete the following (adapt as needed for backend or frontend):

1. Implement the required feature or fix as described in the ticket.
2. Define or update API endpoints (if applicable).
3. Add input validation and error handling.
4. Suggest or update database schema changes (if applicable).
5. Add or update unit and integration tests.
6. Ensure UI/UX consistency and accessibility (for frontend).
7. Follow all .agent/.cursor rules and best practices.

Generate clean, production-ready code and documentation.
`;

            fs.writeFileSync(filePath, content);

            // Open file in editor
            const doc = await vscode.workspace.openTextDocument(filePath);
            await vscode.window.showTextDocument(doc);

            vscode.window.showInformationMessage(`Ticket ${ticketId} loaded successfully 🚀`);

            // Prompt to create a git branch based on ticket
            let branchBase = ticketId;
            let branchPrefix = 'feature';
            if (Array.isArray(card.labels) && card.labels.length > 0 && card.labels[0].name) {
                // Use the first label as the prefix, sanitized
                branchPrefix = card.labels[0].name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
            }
            let safeTitle = ticketId;
            if (card.name) {
                // Sanitize title: lowercase, replace spaces with dashes, remove special chars
                safeTitle = card.name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').substring(0, 30);
            }
            branchBase = `${branchPrefix}/${ticketId}/${safeTitle}`;
            let createBranch;
            do {
                createBranch = await vscode.window.showInformationMessage(
                    `Do you want to create a git branch for this ticket?`,
                    { modal: true, detail: 'You must choose Yes or No to continue.' },
                    'Yes', 'No'
                );
            } while (createBranch !== 'Yes' && createBranch !== 'No');
            if (createBranch === 'Yes') {
                // Prompt for base branch
                const baseBranch = await vscode.window.showInputBox({
                    prompt: 'Enter the base branch to checkout from (e.g., main, develop)',
                    value: 'main'
                });
                if (baseBranch) {
                    const terminal = vscode.window.createTerminal('Create Branch');
                    terminal.show();
                    terminal.sendText(`git fetch origin ${baseBranch}`);
                    terminal.sendText(`git checkout ${baseBranch}`);
                    terminal.sendText(`git pull origin ${baseBranch}`);
                    terminal.sendText(`git checkout -b ${branchBase}`);
                }
            }

        } catch (error) {
            console.error(error);
            let message = 'Failed to fetch Trello ticket';
            if (axios.isAxiosError(error)) {
                if (error.response) {
                    message += `: ${error.response.status} ${error.response.statusText}`;
                    if (error.response.data && typeof error.response.data === 'object') {
                        if (error.response.data.message) {
                            message += ` - ${error.response.data.message}`;
                        } else {
                            message += ` - ${JSON.stringify(error.response.data)}`;
                        }
                    } else if (typeof error.response.data === 'string') {
                        message += ` - ${error.response.data}`;
                    }
                } else if (error.request) {
                    message += ': No response received from Trello API.';
                } else if (error.message) {
                    message += `: ${error.message}`;
                }
            } else if (error instanceof Error) {
                message += `: ${error.message}`;
            }
            vscode.window.showErrorMessage(message);
        }
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}