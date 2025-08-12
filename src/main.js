const config = require('config');
const discordToken = config.get('discord.token');
const prefix = config.get('discord.prefix');

// discord
const Discord = require('discord.js');
const client = new Discord.Client();

// radio
const radio = require('./command/radio.js');

// Discord
client.on('ready', () => {
    console.log(`Logged in as ${client.user.username}!`);
    console.log(`Number of users: ${client.users.size}!`);
    client.user.setPresence({game: {name: prefix+'help'}});
    // restart
    setInterval(function() {
        console.log('Bot reset');
        process.exit(1);
    }, 43200000); // 12 hours
});

client.on('message', (message)=>{
    radio(message);
});

client.login(discordToken);
