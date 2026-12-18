---
title: Projects
icon: fas fa-code
order: 1
---

Tools and labs I've built. Each one has its own repository with the code and a README.

## CVEHawk

[github.com/nicolinastefan/cvehawk](https://github.com/nicolinastefan/cvehawk)

A web app that takes an Nmap XML scan, matches the detected services against the NVD API using CPE identifiers and shows the known CVEs for each host. You can filter results by CVSS score and export them to Markdown.

**Stack:** Python, FastAPI, PostgreSQL, NVD API

## LogSentry

[github.com/nicolinastefan/logsentry](https://github.com/nicolinastefan/logsentry)

A command-line tool that parses SSH auth logs and web server access logs to spot brute-force attempts and scanning activity. Pure Python, no dependencies.

**Stack:** Python

## ScanScribe

A web app that parses Nmap XML, stores the findings in PostgreSQL and generates a draft penetration test report from them with an LLM.

**Stack:** Python, FastAPI, PostgreSQL

## Wazuh SIEM lab

A school lab where I set up Wazuh as a single-node SIEM for a fictional company network in VMware. I deployed agents on Windows 11, Debian and AlmaLinux, added Sysmon, PowerShell logging and auditd, then wrote a test plan and ran it to check which attacks the setup actually detects.

**Stack:** Wazuh, Sysmon, auditd, VMware

## Forensics tools

- **FSEvents timeline parser:** builds a timeline from macOS FSEvents logs.
- **EVTX triage tool:** pulls the interesting events out of Windows event logs for a quick first look.
