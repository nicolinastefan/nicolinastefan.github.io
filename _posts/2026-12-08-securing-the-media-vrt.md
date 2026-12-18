---
layout: post
title: "Securing the Media: Cybersecurity at a National Broadcaster"
date: 2026-12-08 19:00:00 +0100
event: Tech & Meet, Howest Campus Brugge
speaker: Talk by Gerben Dierick, CISO at VRT
excerpt: "If a device processes network traffic and has a web interface, it's a computer. Notes on exposed broadcast gear, hardcoded vendor passwords and embargoed footage."
tags: [OT security, Shodan, media]
---

<!-- Add your photo: put it in assets/img/ and uncomment the line below -->
<!-- ![Tech & Meet session with Gerben Dierick](/assets/img/vrt-session.jpg) -->

## What the session was about

The main message was simple: if a device processes network traffic and has a web interface, it's a computer. That's true even when the vendor and the people using it don't see it that way.

Gerben showed how easy it is to find broadcast equipment exposed online. With a quick Shodan search he found vMix video mixers that anyone could reach, where you could switch cameras or draw over the live video feed.

He also talked about the JT-NM Tested event, where vendors bring their broadcast equipment to test it together. He was part of the EBU team that ran a mandatory security check on every device. Some devices had hardcoded support passwords that vendors used for remote access, and the team managed to recover them.

Other examples were devices with a hardcoded IP address and a default password that can't be changed, manuals that say "do not connect to a network", and vendors who ask you not to update or install anything on their equipment. My favourite story was a hacked graphics server at a TV station he once helped. People were using it to host and share Simpsons episodes, and the station could have ended up broadcasting them without noticing.

He also explained why confidentiality matters in news. Embargoed footage, like a politician's resignation speech that can only air the next day, can leak if it's sent over an unencrypted satellite link.

## What I took from it

Most of what we do in class assumes a normal IT network with servers and laptops. This session showed that a lot of the real risk sits in equipment nobody thinks of as IT. A video mixer or a graphics server doesn't get patched or monitored like a workstation, so it's an easy way in.

The same problem shows up in hospitals and factories. The answer Gerben kept coming back to was segmentation and a strong perimeter, because you often can't fix the device itself.

It also changed how I look at Shodan. I'd used it before as a recon tool in pentesting labs, but seeing live, unprotected broadcast gear made it clear how much is exposed by accident. It's a good reminder to always include "unusual" devices when I scan or assess a network.
