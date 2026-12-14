Personalize career-ops for my search. Edit only user-layer files (config/profile.yml, modes/_profile.md, modes/_brief.md, portals.yml) - never modes/_shared.md.

Targeting:
- Roles (primary): Azure Cloud Architect, Azure Solutions Architect, Azure DevOps Architect, Lead/Principal Azure DevOps Engineer
- Roles (secondary): Senior/Lead DevOps Engineer (Azure), Platform Engineering Lead, Cloud Infrastructure Architect, SRE Lead (Azure/AKS)
- Seniority: 12+ years; skip junior/mid roles (minimum experience below 8 years)
- Location: Hyderabad first, then Bengaluru / Pune / Chennai / remote-India; hybrid OK
- Core stack: Azure, AKS, Terraform, Bicep, Azure DevOps, GitHub Actions, Landing Zones (CAF/WAF), FinOps, Azure Policy, Defender for Cloud
- Build these from cv.md; ask me before adding any fact that is not in cv.md.

portals.yml:
1. title_filter.positive: Azure, Cloud Architect, Solutions Architect, DevOps Architect, DevOps Lead, Principal DevOps, Platform Engineer, Platform Engineering, SRE, Site Reliability, Infrastructure Architect, Landing Zone, FinOps
   title_filter.negative: Junior, Intern, Trainee, Fresher, Graduate, Associate Engineer, Java, .NET Developer, Data Scientist, Sales
2. location_filter: allow India, Hyderabad, Bengaluru, Bangalore, Pune, Chennai, Remote (India)
3. Disable (enabled: false) every existing search_queries entry and tracked company not relevant to Azure/DevOps/cloud architecture roles in India.
4. Add these search_queries (enabled: true):
   - LinkedIn — Azure Architect India:   site:linkedin.com/jobs/view ("Azure Architect" OR "Azure Solutions Architect" OR "Azure Cloud Architect") (Hyderabad OR Bengaluru OR India)
   - LinkedIn — Azure DevOps Lead India: site:linkedin.com/jobs/view ("Azure DevOps" ("Lead" OR "Architect" OR "Principal")) (Hyderabad OR Bengaluru OR India)
   - LinkedIn — Platform/SRE India:      site:linkedin.com/jobs/view ("Platform Engineering" OR "SRE Lead" OR "Cloud Infrastructure Architect") Azure India
   - Naukri — Azure Architect:          site:naukri.com/job-listings ("azure-architect" OR "azure-solution-architect" OR "cloud-architect") hyderabad
   - Greenhouse/Lever/Ashby — Azure India: (site:boards.greenhouse.io OR site:job-boards.greenhouse.io OR site:jobs.lever.co OR site:jobs.ashbyhq.com) ("Azure" ("Architect" OR "DevOps" OR "Platform")) (India OR Hyderabad OR Bengaluru)
   - Workday — Azure Architect India:     site:myworkdayjobs.com ("Azure Architect" OR "Cloud Architect" OR "DevOps Architect") India
5. Add tracked companies with public ATS boards that hire Azure architects in Hyderabad/Bengaluru (e.g. product companies and GCCs). Verify each careers URL/API before adding.

Then run: node doctor.mjs --json  and  node validate-portals.mjs  and show me the diff of portals.yml.
