#!/usr/bin/env bash
set -euo pipefail

# Firefox audio-only playback requires a working OS audio sink even in headless
# mode. A PulseAudio null sink consumes real decoded samples without speakers.
# Do not mute media, replace play(), or ignore native MediaError assertions.
pulseaudio --start --exit-idle-time=-1
pactl load-module module-null-sink sink_name=qamar_ci sink_properties=device.description=Qamar_CI
pactl set-default-sink qamar_ci
{
  pactl info
  pactl list short sinks
} | tee /tmp/qamar-audio.log
pactl list short sinks | awk '$2 == "qamar_ci" { found = 1 } END { exit !found }'
