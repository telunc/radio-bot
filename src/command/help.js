const version = require('../../package.json').version;
const name = require('../../package.json').bot;
const Table = require('easy-table');
const config = require('config');
const prefix = config.get('discord.prefix');
const MAXLEN = 30;
let radio = require('../radio.json');

// Configure json to arrays
let keys = Object.keys(radio);
let help = [];
let data = [];
let boxSize = 0;
keys.forEach(function(key) {
    data.push({ cmd: `${prefix}${key}`, title: `[${radio[key].title}]` });
});

let t = new Table;
data.forEach(function(data) {
    t.cell('Product Id', data.cmd);
    t.cell('Description', data.title);
    t.newRow();
});
let strings = t.print().split('\n');

let temp = `\`\`\`css\n[${name} - v${version}]\n\n`;
strings.forEach(function(string, i) {
    temp += string + '\n';
    boxSize++;
    if (boxSize >= MAXLEN || i === strings.length - 1) {
        help.push(temp + '\n```');
        temp = '```css\n';
        boxSize = 0;
    }
});

module.exports = function(message) {
    if (message.channel.type !== 'dm') {
        message.channel.send('Okay, Check your Private Message!');
    }
    help.forEach(function(msg) {
        message.author.send(msg);
    });
};