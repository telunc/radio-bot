var spawn = require('child_process').spawn;
var split = require('split');

class rtmpDump {
    end() {
        this.rtmpdump.kill();
    }
    createStream(options) {

        // build an argument array from an object, skipping null *values*
        // { b: 'foo', o: null, bar: 'baz' } becomes "-b foo -o --bar baz"
        var args = [];
        Object.keys(options).forEach(function(key) {
            if (key.length === 1) args.push('-' + key);
            else args.push('-' + key);
            if (options[key]) args.push(options[key]);
        });

        this.rtmpdump = spawn('rtmpdump', args);

        var readable = this.rtmpdump.stdout;

        this.rtmpdump.stderr
            .pipe(split(/\r(?!\n)/))
            .once('data', function() {
                // emit event here
            });

        return readable;
    }
}

module.exports = rtmpDump;