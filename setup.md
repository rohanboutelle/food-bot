This guide covers the installation and configuration of the Rob Checkout bot to ensure the ticket system and stylized order embeds function correctly.

🛠️ 1. Installation & Environment
Node.js: Ensure you have Node.js (v18 or higher) installed on your system.

Project Folder: Place the index.js file into a dedicated folder.

Install Library: Open your terminal in that folder and run the following command to install the required library: npm install discord.js

⚙️ 2. Discord Developer Portal Configuration
Application: Select your bot at the Discord Developer Portal.

Message Content Intent: Go to the Bot tab, scroll to Privileged Gateway Intents, and toggle ON the "Message Content Intent".

Bot Token: Click Reset Token, copy the new string, and paste it into the client.login() line at the bottom of your index.js.

Invitation: Go to OAuth2 > URL Generator, select the bot scope and Administrator permission, then use the generated link to invite the bot to your server.

🛡️ 3. Server Permissions & Roles
Administrator: In Server Settings > Roles, ensure the Rob Checkout role has "Administrator" enabled to allow it to create private channels.

Role Hierarchy: Drag the Rob Checkout role to the very top of the roles list.

Configuration IDs: Update the following constants at the top of index.js:

CHEF_ROLE_ID: The ID of the role allowed to claim and close tickets.

OWNER_USER_ID: Your personal Discord User ID to restrict the !setup command to you.

🚀 4. Usage
Start the Bot: Run node index.js in your terminal.

Initialize: Type !setup in your desired channel to post the ordering button.

Order Flow: When a user submits a ticket, the bot will post two embeds: a  summary followed Order style breakdown.

