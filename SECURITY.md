# Security Policy

## Supported Versions

Maintainers provide security fixes for the **main** branch and the **latest released version** only.
Older branches or deprecated releases may not receive security patches.

## Reporting a Vulnerability

**Do NOT open public issues** for security vulnerabilities.

To report a vulnerability:

1. Send an email to **[security@exemplo.com](mailto:security@exemplo.com)** including:

   * A clear and descriptive title
   * A detailed description of the vulnerability
   * Steps to reproduce the issue
   * Expected impact and severity assessment
   * Any available Proof of Concept (PoC)
   * Affected version/commit and environment details

2. Optional: Use encryption (PGP/GPG).
   You may include your public key or request the maintainers’ public key.

We will acknowledge receipt within **72 hours** and provide periodic status updates until the issue is resolved.

## Disclosure Policy

* **Responsible disclosure**: We will work on a fix before any public disclosure
* **Typical timeline**: Up to **90 days** after confirmation, adjustable based on severity or active exploitation
* **Attribution**: Credit will be given to the reporter if desired

## Security Best Practices in This Project

* Tokens and secrets must be managed via `.env` files (**never commit secrets**)
* Apply the **principle of least privilege** to bot permissions
* Validate and sanitize all user input in interactions and commands
* Avoid logging sensitive data
* Perform regular dependency audits and updates

## Recommended Mitigations for Users

* Keep Node.js up to date
* Always upgrade to the latest bot release
* Limit bot permissions to what is strictly necessary
* Secure `.env` files and restrict access to servers and CI environments

## CVE / CVSS

If the vulnerability qualifies, we can assist with the **CVE request process**.
Please include a suggested **CVSS v3.1 severity score** when possible.

