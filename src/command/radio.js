const https = require('https');
const http = require('http');
const radio = require('../radio.json');
const help = require('./help.js');
const rtmpdump = require('./worker/rtmp.js');
const config = require('config');
const prefix = config.get('discord.prefix');
let channels = [];

module.exports = function(message) {

    // command
    if (!message.content.startsWith(prefix)) return null;
    let command = message.content.replace(prefix, '');

    if (command === 'help') help(message);
    if (command === 'leave') leave(message);

    // check if command exists
    if (radio.hasOwnProperty(command)) {

        // play audio
        let voiceChannel = message.member.voiceChannel;
        let channel = channels[message.guild.id];
        if (!channel) {
            if (!voiceChannel) return message.reply('you are not in a voice channel');
            channel = channels[message.guild.id] = {
                'voiceChannel': voiceChannel,
                'url': radio[command].url
            };
            voiceChannel.join().then((connection) => {
                channel.connection = connection;
                playRadio(channel, connection, channel.url);
            }).catch((err) => {
                // voice connection error
                console.log(err);
            });
        } else {
            channel.url = radio[command].url;
            channel.playing = true;
            if (channel.dispatcher) {
                channel.dispatcher.end();
            } else {
                playRadio(channel, channels[message.guild.id].connection, channel.url);
            }
        }
        message.channel.send({
            embed: {
                title: `Playing: ${radio[command].title}`,
                color: 0x005494
            }
        }).then(m => channel.playingMessage = m);
    }
};

function leave(message) {
    if (!message.member) return null;
    let channel = channels[message.guild.id];
    if (channel) {
        channel.playing = false;
        channel.dispatcher.end();
        channel.voiceChannel.leave();
        delete channels[message.guild.id];
    }
}

function playRadio(channel, voiceChannel, url) {
    console.log('creating stream');
    getStream(channel, url).then(res => {
        let dispatcher = voiceChannel.playStream(res);
        dispatcher.on('end', () => {
            console.log('stream ended');
            if (channel.rtmp) channel.rtmp.end();
            channel.dispatcher = null;
            if (channel.playing) playRadio(channel, voiceChannel, channel.url);
        });
        dispatcher.on('error', err => {
            console.log(`Playstream error voice connection: ${err.stack}`);
        });
        channel.dispatcher = dispatcher;
    });
}

function getStream(channel, url) {
    return new Promise(resolve => {
        let stream;
        if (url.startsWith('async')) {
            resolve(url);
        } else if (url.startsWith('http://')) {
            resolve(url);
            stream = http.get(url, res => {
                if (res['statusCode'] === 403) {
                    if (channel.playingMessage) channel.playingMessage.edit({
                        embed: {
                            title: 'Our server is not hosted in Canada. Cannot stream from this radio station.',
                            color: 0x005494
                        }
                    });
                }
                resolve(res);
            });
            stream.on('error', (error) => {
                console.error(error);
            });
        } else if (url.startsWith('https://')) {
            stream = https.get(url, res => resolve(res));
            stream.on('error', (error) => {
                console.error(error);
            });
        } else {
            //rtmp files
            var options = { r: url, v: true };
            channel.rtmp = new rtmpdump();
            let stream = channel.rtmp.createStream(options);
            resolve(stream);
        }
    });
}