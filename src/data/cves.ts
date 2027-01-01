export interface CveItem {
  id: string;
  vendor: string;
  product: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM";
  cvss: string;
  cwe: string;
  title: string;
  description: string;
  cveUrl: string;
  writeupUrl?: string;
  year: string;
}

export const cveList: CveItem[] = [
  {
    id: "CVE-2026-16272",
    vendor: "PayTR",
    product: "WHMCS iFrame API",
    severity: "CRITICAL",
    cvss: "9.1",
    cwe: "CWE-348",
    title: "Client IP Spoofing via Untrusted HTTP Headers",
    description:
      "The getUserIp() routine in paytr.php reads untrusted HTTP_CLIENT_IP and HTTP_X_FORWARDED_FOR headers to determine the client IP address. An attacker can spoof user_ip fed into HMAC-SHA256 calculations, bypassing IP verification and anti-fraud filters.",
    cveUrl: "https://www.cve.org/CVERecord?id=CVE-2026-16272",
    writeupUrl: "/blog/paytr-whmcs-payment-gateway-vulnerabilities",
    year: "2026",
  },
  {
    id: "CVE-2026-16037",
    vendor: "PayTR",
    product: "WHMCS iFrame API",
    severity: "HIGH",
    cvss: "7.5",
    cwe: "CWE-208",
    title: "Callback Authentication Bypass via Timing Attack",
    description:
      "The payment callback verification evaluates incoming HMAC-SHA256 tokens using standard non-constant-time equality operators. An attacker measuring microscopic response time discrepancies can perform an oracle timing attack to reconstruct the hash.",
    cveUrl: "https://www.cve.org/CVERecord?id=CVE-2026-16037",
    writeupUrl: "/blog/paytr-whmcs-payment-gateway-vulnerabilities",
    year: "2026",
  },
  {
    id: "CVE-2026-16025",
    vendor: "PayTR",
    product: "WHMCS iFrame API",
    severity: "HIGH",
    cvss: "7.5",
    cwe: "CWE-1284",
    title: "Improper Payment Amount Validation",
    description:
      "The payment callback validates the HMAC-SHA256 signature but never compares total_amount against the WHMCS invoice total, allowing an invoice to be marked fully paid with a partial or zero payment.",
    cveUrl: "https://www.cve.org/CVERecord?id=CVE-2026-16025",
    writeupUrl: "/blog/paytr-whmcs-payment-gateway-vulnerabilities",
    year: "2026",
  },
  {
    id: "CVE-2026-80443",
    vendor: "HAVELSAN",
    product: "Sef AI Platform",
    severity: "HIGH",
    cvss: "7.4",
    cwe: "CWE-295",
    title: "Insecure TLS Certificate Validation in API Tool Runner",
    description:
      "Sef's API tool runner sets InsecureSkipVerify: true on outbound HTTPS requests, disabling TLS certificate checks and exposing API calls to MITM interception.",
    cveUrl: "https://www.cve.org/CVERecord?id=CVE-2026-80443",
    writeupUrl: "/blog/havelsan-liman-and-sef-vulnerabilities",
    year: "2026",
  },
  {
    id: "CVE-2026-124465",
    vendor: "Trendyol",
    product: "kafka-konsumer",
    severity: "HIGH",
    cvss: "7.1",
    cwe: "CWE-617",
    title: "Denial of Service via Batch Consumer Panic",
    description:
      "Trendyol kafka-konsumer can panic when a Kafka record exceeds MessageGroupByteSizeLimit, allowing an attacker able to write to the topic to crash the consumer and cause persistent crash loops.",
    cveUrl: "https://www.cve.org/CVERecord?id=CVE-2026-124465",
    writeupUrl: "/blog/trendyol-kafka-konsumer-batch-consumer-panic",
    year: "2026",
  },
  {
    id: "CVE-2026-77707",
    vendor: "HAVELSAN",
    product: "Liman Render Engine",
    severity: "MEDIUM",
    cvss: "5.9",
    cwe: "CWE-295",
    title: "TLS Certificate Verification Bypass in Keycloak Flow",
    description:
      "Liman Render Engine authenticates user sessions with Keycloak using InsecureSkipVerify: true, globally eliminating TLS trust evaluation and allowing certificate spoofing to harvest credentials.",
    cveUrl: "https://www.cve.org/CVERecord?id=CVE-2026-77707",
    writeupUrl: "/blog/havelsan-liman-and-sef-vulnerabilities",
    year: "2026",
  },
  {
    id: "CVE-2026-77703",
    vendor: "HAVELSAN",
    product: "Liman Render Engine",
    severity: "MEDIUM",
    cvss: "5.9",
    cwe: "CWE-322",
    title: "Strict SSH Host Key Verification Bypass",
    description:
      "The remote server management handler binds SSH connections using ssh.InsecureIgnoreHostKey(), enabling attackers performing ARP spoofing to capture SSH administrative credentials in transit.",
    cveUrl: "https://www.cve.org/CVERecord?id=CVE-2026-77703",
    writeupUrl: "/blog/havelsan-liman-and-sef-vulnerabilities",
    year: "2026",
  },
  {
    id: "CVE-2026-134553",
    vendor: "Wiro AI",
    product: "Wiro-MCP",
    severity: "MEDIUM",
    cvss: "5.3",
    cwe: "CWE-918",
    title: "Server-Side Request Forgery in upload_file",
    description:
      "The upload_file tool in @wiro-ai/wiro-mcp (v1.3.0) accepts an arbitrary URL parameter and downloads content without validating destination IP address or scheme, enabling Server-Side Request Forgery (SSRF).",
    cveUrl: "https://www.cve.org/CVERecord?id=CVE-2026-134553",
    writeupUrl: "/blog/wiro-ai-mcp-server-side-request-forgery",
    year: "2026",
  },
];
