const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    ModalBuilder, 
    TextInputBuilder, 
    TextInputStyle, 
    ChannelType, 
    Events,
    PermissionFlagsBits 
} = require('discord.js');

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages, 
        GatewayIntentBits.MessageContent
    ] 
});

// --- CONFIGURATION ---
const CHEF_ROLE_ID = 'PUT YOUR CHEF ROLE ID HERE'; // Replace with your Chef role ID
const OWNER_USER_ID = 'PUT OWNER USER ID HERE'; // Replace with owner Discord user ID

client.on('messageCreate', async (message) => {
    if (message.content === '!setup' && message.author.id === OWNER_USER_ID) {
        const setupEmbed = new EmbedBuilder()
            .setColor('#f39c12')
            .setTitle('🍽️ Start An UberEats Order')
            .setDescription('Welcome to **Rob Checkout**!\n\nClick the button below to open an order ticket.')
            .setFooter({ text: 'Powered by Rob Checkout' });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('open_modal_button')
                .setLabel('Create Order Ticket')
                .setEmoji('📩')
                .setStyle(ButtonStyle.Secondary)
        );

        await message.channel.send({ embeds: [setupEmbed], components: [row] });
        await message.delete().catch(() => {}); 
    }
});

client.on(Events.InteractionCreate, async (interaction) => {
    if (interaction.isButton() && interaction.customId === 'open_modal_button') {
        const modal = new ModalBuilder().setCustomId('orderModal').setTitle('Rob Checkout Order');
        const fields = [
            { id: 'groupLink', label: 'Grouplink', style: TextInputStyle.Short },
            { id: 'address', label: 'Delivery Address', style: TextInputStyle.Short },
            { id: 'instructions', label: 'Delivery Instructions', style: TextInputStyle.Paragraph },
            { id: 'tip', label: 'Tip', style: TextInputStyle.Short },
            { id: 'subtotal', label: 'Subtotal', style: TextInputStyle.Short }
        ].map(f => new ActionRowBuilder().addComponents(
            new TextInputBuilder().setCustomId(f.id).setLabel(f.label).setStyle(f.style).setRequired(true)
        ));
        modal.addComponents(...fields);
        await interaction.showModal(modal);
    }
});

client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isModalSubmit()) return;

    if (interaction.customId === 'orderModal') {
        await interaction.deferReply({ flags: [64] });

        try {
            const groupLink = interaction.fields.getTextInputValue('groupLink');
            const address = interaction.fields.getTextInputValue('address');
            const instructions = interaction.fields.getTextInputValue('instructions') || "N/A";
            const tip = interaction.fields.getTextInputValue('tip') || "0";
            const subtotal = interaction.fields.getTextInputValue('subtotal');

            const ticketChannel = await interaction.guild.channels.create({
                name: `🛒-${interaction.user.username}`,
                type: ChannelType.GuildText,
                permissionOverwrites: [
                    { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles] },
                    { id: CHEF_ROLE_ID, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
                ],
            });

            // 1. First Embed: Deal Diner Style
            const dealDinerEmbed = new EmbedBuilder()
                .setColor('#f39c12')
                .setTitle(`🍽️ Thank You for Ordering with Rob Checkout! 🍽️`)
                .setDescription(`👤 **Customer Name:** ${interaction.user.username}\n📦 **Your order is being prepared!**\n🔗 [Click here to track your order](${groupLink})\n✨ We appreciate your support and hope you enjoy your meal! ✨\n🔔 Stay tuned for updates!`)
                .setTimestamp();

            // 2. Second Embed: James's Group Order Style
            const jamesOrderEmbed = new EmbedBuilder()
                .setColor('#2b2d31')
                .setTitle(`🍽️ ${interaction.user.username}'s group order`)
                .addFields(
                    { name: '🔗 **Group Link**', value: `• [Open Cart](${groupLink})` },
                    { name: '🏠 **Delivery Address**', value: `• ${address}` },
                    { name: '📜 **Breakdown**', value: `• *Subtotal:* $${subtotal}\n• *Delivery Fee:* $0.00\n• *Tip:* $${tip}` },
                    { name: '📝 **Instructions**', value: `• ${instructions}` }
                )
                .setFooter({ text: interaction.user.username, iconURL: interaction.user.displayAvatarURL() });

            const claimRow = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('claim_ticket').setLabel('Claim Order').setStyle(ButtonStyle.Success)
            );

            // Post both things into the new channel
            await ticketChannel.send({ 
                content: `<@&${CHEF_ROLE_ID}> New order logged!`,
                embeds: [dealDinerEmbed, jamesOrderEmbed], 
                components: [claimRow] 
            });

            await interaction.editReply({ content: `✅ Ticket created: ${ticketChannel}` });

        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: "❌ Error: Bot needs 'Administrator' permission!" });
        }
    }
});

client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isButton()) return;

    if (interaction.customId === 'claim_ticket') {
        if (!interaction.member.roles.cache.has(CHEF_ROLE_ID)) {
            return interaction.reply({ content: "❌ Chefs only!", flags: [64] });
        }
        const closeRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('close_ticket').setLabel('Close Ticket').setStyle(ButtonStyle.Danger)
        );
        await interaction.update({ components: [] });
        await interaction.followUp({ content: `👨‍🍳 Order claimed by ${interaction.user}.`, components: [closeRow] });
    }

    if (interaction.customId === 'close_ticket') {
        if (!interaction.member.roles.cache.has(CHEF_ROLE_ID)) {
            return interaction.reply({ content: "❌ Chefs only!", flags: [64] });
        }
        await interaction.reply("🔒 Closing ticket in 5 seconds...");
        setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    }
});

client.once('clientReady', (c) => console.log(`${c.user.tag} is online and ready!`));

client.login('PUT YOUR BOT TOKEN HERE'); // Replace with your bot token