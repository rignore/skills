# Security Baseline — Opt-In

**Extension**: Security Baseline

## Opt-In Prompt

Present this decision in the Requirements Analysis chat. Explain that the security baseline adds blocking checks for secret handling, access control, input validation, data exposure, and other applicable security risks. The agent records the response; the user does not edit this file.

```markdown
## Question: Security Extensions
Should security extension rules be enforced for this project?

A) Enforce the security baseline (Recommended for production, credentials, personal data, or external access) — applicable security findings block stage completion. Benefit: security requirements are designed and tested early. Cost/risk: more design work and possible implementation scope.
B) Do not enable this extension — continue without the additional AI-DLC security gate; platform and general safety rules still apply. Benefit: lower process overhead for disposable prototypes. Cost/risk: project-specific security gaps may not receive a dedicated blocking review.
X) Other — describe which security areas should be blocking in chat.
```
