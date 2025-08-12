docker build -t radio-bot .
docker run \
    --restart on-failure \
    --name "radio-bot" \
    -d radio-bot
