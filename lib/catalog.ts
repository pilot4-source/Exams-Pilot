import examData from "./data/exam.json";
export type DemoQA = { q: string; a: string };

export type VendorSlug =
  | "microsoft" 
  | "amazon"
  | "cisco"
  | "adobe"
  | "aapc"
  | "aafm"
  | "a10networks"
  | "aacn"
  | "aace"
  | "vmware"
  | "comptia"
  | "salesforce"
  | "palo-alto-networks"
  | "acams"
  | "servicenow"
  | "github"
  | "checkpoint"
  | "databricks"
  | "oracle"
  | "cwnp"
  | "bcs"
  | "talend"
  | "fortinet"
  | "juniper"
  | "tibco"
  | "google" 
  | "trend"
  | "tia"
  | "tableau"
  | "vce"
  | "usmle"
  | "uipath"
  | "veritas"
  | "the-open-group"
  | "symantec"
  | "splunk"
  | "isc2"
  | "linux-foundation"
  | "scrum"
  | "aace-international"
  | "iia"
  | "cyberark"
  | "cloudera"
  | "cfa-institute"
  | "broadcom"
  | "mulesoft"
  | "intel"
  | "riverbed"
  | "redhat"
  | "veeam"
  | "ni"
  | "nutanix"
  | "citrix"
  | "sailpoint"
  | "istqb"
  | "pmi"
  | "snowflake"
  | "sap"
  | "nokia"
  | "avaya"
  | "aruba"
  | "prmia"
  | "itil"
  | "lpi"
  | "mile2"
  | "accessdata"
  | "acfe"
  | "aci"
  | "acme-packet"
  | "acmp-global"
  | "acsm"
  | "admission-tests"
  | "ace-fitness"
  | "afp"
  | "aga"
  | "agrc"
  | "ahima"
  | "alibaba"
  | "alfresco"
  | "aiwmi"
  | "aiim"
  | "aicpa"
  | "ahlei"
  | "ahip"
  | "american-college"
  | "american-bankers-association"
  | "ama"
  | "altiris"
  | "android"
  | "apa"
  | "apbm"
  | "api"
  | "apics"
  | "apm"
  | "apmg-international"
  | "appian"
  | "apse"
  | "arcitura"
  | "ardms"
  | "arm"
  | "arista"
  | "asis"
  | "bci"
  | "asq"
  | "aviatrix"
  | "axis-communications"
  | "atd"
  | "aswb"
  | "astqb"
  | "atlassian"
  | "autodesk"
  | "bbpsd"
  | "bacb"
  | "bea"
  | "blackberry"
  | "beac"
  | "bicsi"
  | "business-objects"
  | "blockchain"
  | "blue-coat"
  | "blue-prism"
  | "brocade"
  | "c++institute"
  | "ca-technologies"
  | "certinia"
  | "certnexus"
  | "cidq"
  | "cima"
  | "cips"
  | "cloudbees"
  | "cognos"
  | "cohesity"
  | "computer-associates"
  | "confluent"
  | "cpa"
  | "crowdstrike"
  | "csi"
  | "csa"
  | "cyber-ab"
  | "fujitsu"
  | "fsmtb"
  | "foundry"
  | "forescout"
  | "finra"
  | "filemaker"
  | "facebook"
  | "f5"
  | "extreme-networks"
  | "exam-express"
  | "esri"
  | "ericsson"
  | "enterprisedb"
  | "enterasys"
  | "ecdl"
  | "dsci"
  | "docker"
  | "dmi"
  | "dell"
  | "dassault-systemes"
  | "dama"
  | "isqi"
  | "ism"
  | "isilon"
  | "iseb"
  | "iqn"
  | "infosys"
  | "informatica"
  | "infor"
  | "infoblox"
  | "imanet"
  | "iisfa"
  | "iiba"
  | "ifpug"
  | "ifse-institute"
  | "ifoa"
  | "ifma"
  | "icma"
  | "icf"
  | "icdl"
  | "ibqh"
  | "iassc"
  | "iapp"
  | "iaap"
  | "hyperion"
  | "hrpa"
  | "hrci"
  | "hortonworks"
  | "hitrust"
  | "hipaa"
  | "hfma"
  | "hdi"
  | "hclsoftware"
  | "hbx"
  | "hashicorp"
  | "haad"
  | "h3c"
  | "guidance-software"
  | "gri"
  | "gre"
  | "giac"
  | "gfoa"
  | "genesys"
  | "ged"
  | "garp"
  | "peoplecert"
  | "pecb"
  | "pci"
  | "paypal"
  | "outsystems"
  | "omsb"
  | "omg"
  | "okta"
  | "oceg"
  | "nvidia"
  | "nuage-networks"
  | "nsca"
  | "novell"
  | "nortel"
  | "nfpa"
  | "network-general"
  | "netsuite"
  | "netskope"
  | "nclex"
  | "ncma"
  | "nbrc"
  | "nahq"
  | "nahp"
  | "nacva"
  | "nabp"
  | "mysql"
  | "mssc"
  | "msp"
  | "mrcpuk"
  | "motorola-solutions"
  | "mongodb"
  | "mikrotik"
  | "micro-focus"
  | "medical-tests"
  | "mcdata"
  | "mcafee"
  | "magento"
  | "lsi"
  | "lsat"
  | "lotus"
  | "logical-operations"
  | "liferay"
  | "lenovo"
  | "legato"
  | "jumpcloud"
  | "rsa"
  | "dell-emc"
  | "huawei"
  | "hp";

export type Vendor = { slug: VendorSlug; name: string };

export type Exam = {
  vendor: VendorSlug;
  slug: string;               // use as unique id
  examtitle: string;          // e.g. "Amazon AIF-C01"
  examcode: string;           // e.g. "AIF-C01"
  examname: string;   
  examcertification: string        // e.g. "AWS Certified ..."
  price: number;              // USD
  review: number;
  updateDate: string;         // e.g. "Oct 04, 2025"
  totalQuestions: number;
  formats: string[];          // ["PDF", ...]
  follower: string;           // detail page text
  demoQuestions?: DemoQA[];   // per-exam demo Q&A (optional)
};

// --- Vendor List ---
export const VENDORS: Vendor[] = [
  { slug: "amazon", name: "Amazon" },
  {slug: "a10networks", name: "A10 Networks"},
  {slug: "aace-international", name: "Aace International"},
  {slug: "acfe", name: "ACFE"},
  {slug: "aci", name: "ACI"},
  {slug: "acme-packet", name: "ACME Packet"},
  {slug: "acmp-global", name: "ACMP Global"},
  {slug: "alibaba", name: "Alibaba"},
  {slug: "alfresco", name: "Alfresco"},
  {slug: "atlassian",name: "Atlassian"},
  {slug: "android", name: "Android"},
  {slug: "arcitura", name: "Arcitura"},
  {slug: "arista", name: "Arista"},
  {slug: "atd", name: "ATD"},
  {slug: "aiwmi", name: "AIWMI"},
  {slug: "asq", name: "ASQ"},
  {slug: "aviatrix",name: "Aviatrix"},
  {slug: "autodesk", name: "Autodesk"},
  {slug: "arm", name: "ARM"},
  {slug: "aiim", name: "AIIM"},
  {slug: "aicpa", name: "AICPA"},
  {slug: "aswb", name: "ASWB"},
  {slug: "astqb",name:"ASTQB"},
  {slug: "ahlei", name: "AHLEI"},
  {slug: "ahip", name: "AHIP"},
  {slug: "acsm", name: "ACSM"},
  {slug: "asis", name: "ASIS"},
  {slug: "ardms" ,name: "ARDMS"},
  {slug: "axis-communications",name: "Axis Communications"},
  {slug: "american-bankers-association", name: "American Bankers Association"},
  {slug: "ama", name: "AMA"},
  {slug: "apa", name: "APA"},
  {slug: "apbm", name: "APBM"},
  {slug: "api", name: "API"},
  {slug: "altiris", name: "Altiris"},
  {slug: "american-college" , name: "American College"},
  {slug: "accessdata", name: "AccessData"},
  {slug: "admission-tests", name: "Admission Tests"},
  {slug: "ace-fitness", name: "ACE Fitness"},
  {slug: "apm", name: "APM"},
  {slug: "afp", name: "AFP"},
  {slug: "aga", name: "AGA"},
  {slug: "agrc", name: "AGRC"},
  {slug: "apics", name: "APICS"},
  {slug: "ahima", name: "AHIMA"},
  { slug: "aacn", name: "AACN" },
  { slug: "acams", name: "Acams" },
  { slug: "adobe", name: "Adobe"},
  { slug: "aapc", name: "AAPC"},
  { slug: "apmg-international" , name: "APMG International"},
  {slug: "appian", name: "Appian"},
  {slug: "apse", name: "APSE"},
  {slug: "aafm", name: "AAFM"},
  {slug:"aace", name: "AACE"},
  {slug: "aruba", name: "Aruba" },
  {slug: "avaya", name: "Avaya" },
  {slug:"bcs" , name:"BCS"},
  {slug: "bci", name: "BCI" },
  {slug: "bbpsd", name: "BBPSD" },
  {slug: "bacb", name: "BACB" },
  {slug: "blackberry", name: "BlackBerry" },
  {slug: "business-objects", name: "Business Objects" },
  {slug: "blue-coat", name: "Blue Coat" },
  {slug: "blue-prism", name: "Blue Prism" },
  {slug: "brocade", name: "Brocade" },
  {slug: "blockchain", name: "Blockchain" },
  {slug: "bicsi", name: "BICSi"},
  {slug: "bea", name: "BEA" },
  {slug: "beac", name: "BEAC" },
  {slug: "broadcom", name: "Broadcom" },
  { slug: "cisco", name: "Cisco" },
  { slug: "comptia", name: "CompTIA" },
  {slug: "cyber-ab", name: "Cyber AB"},
  {slug: "csa", name: "CSA"},
  {slug: "csi", name: "CSI"},
  {slug: "crowdstrike", name: "CrowdStrike"},
  {slug: "cpa", name: "CPA"},
  {slug: "confluent" , name: "Confluent"},
  {slug: "computer-associates", name: "Computer-Associates"},
  {slug: "cohesity", name: "Cohesity"},
  { slug: "citrix", name: "Citrix" },
  {slug: "cyberark", name: "CyberArk"},
  {slug: "cognos",name: "Cognos"},
  {slug: "cloudbees", name: "CloudBees"},
  {slug: "cloudera", name: "Cloudera" },
  {slug: "c++institute", name: "C++Institute"},
  {slug: "cfa-institute", name: "CFA-Institute"},
  { slug: "checkpoint", name: "CheckPoint" },
  {slug: "cips", name: "CIPS"},
  {slug: "cima", name: "CIMA"},
  {slug: "certnexus", name: "CertNexus"},
  {slug: "certinia", name: "Certinia"},
  {slug: "cidq", name:"CIDQ"},
  {slug: "cwnp", name: "CWNP"},
  {slug: "ca-technologies", name: "CA Technologies"},
  { slug: "databricks", name: "Databricks" },
  {slug: "dell-emc" , name: "Dell EMC"}, 
  {slug: "dama", name: "DAMA" },
  {slug: "dell", name: "Dell" },
  {slug: "dsci", name: "DSCI" },
  {slug: "docker", name: "Docker" },
  {slug: "dmi", name: "DMI" },
  {slug: "dassault-systemes", name: "Dassault Systemes" },
  {slug: "ecdl" , name: "ECDL"},
  {slug: "enterasys", name: "Entrasys"},
  {slug: "enterprisedb", name: "EnterpriseDB"},
  {slug: "ericsson", name: "Ericsson"},
  {slug: "esri", name: "Esri"},
  {slug: "exam-express", name: "Exam Express"},
  {slug: "extreme-networks", name: "Extreme Networks"},
  {slug: "f5", name: "F5"},
  {slug: "fujitsu", name: "Fujitsu"},
  {slug: "fsmtb", name: "FSMTB"},
  {slug: "foundry", name: "Foundry"},
  {slug: "forescout", name: "Forescout"},
  {slug: "finra", name: "Finra"},
  {slug: "facebook", name: "Facebook"},
  {slug: "filemaker", name: "FileMaker"},
  { slug: "fortinet", name: "Fortinet" },
  { slug: "github", name: "GitHub" },
  { slug: "google", name: "Google" },
  {slug: "genesys", name: "Genesys"},
  {slug: "garp", name: "GARP"},
  {slug: "gfoa", name: "GFOA"},
  {slug: "gri", name: "GRI"},
  {slug: "gre", name: "GRE"},
  {slug: "guidance-software", name: "Guidance Software"},
  {slug:"giac", name: "GIAC"},
  {slug: "h3c", name: "H3C"},
  {slug: "hdi", name: "HDI"},
  {slug: "haad", name: "HAAD"},
  {slug: "hp" , name: "HP"},
  {slug: "huawei" , name: "Huawei"},
  {slug: "hbx", name: "HBX"},
  {slug: "hrpa", name: "HRPA"},
  {slug: "hitrust", name: "Hitrust"},
  {slug: "hipaa", name: "HIPAA"},
  {slug: "hyperion", name: "Hyperion"},
  {slug: "hfma", name: "HFMA"},
  {slug: "hrci", name: "HRCI"},
  {slug:  "hortonworks", name: "Hortonworks"},
  {slug: "hashicorp", name: "HashiCorp"},
  {slug: "hclsoftware", name: "HCLSoftware"},
  {slug: "intel", name: "Intel"},
  { slug: "isc2", name: "ISC2" },
  {slug: "iia", name: "IIA"},
  {slug: "iisfa", name: "IISFA"},
  {slug: "iaap", name: "IAAP"},
  {slug: "iiba", name: "IIBA"},
  {slug: "ifpug", name: "IFPUG"},
  {slug: "ifse-institute", name: "IFSE Institute"},
  {slug: "ifoa", name: "IFOA"},
  {slug: "ifma", name: "IFMA"},
  {slug: "icdl", name: "ICDL"},
  {slug: "ism", name: "ISM"},
  {slug: "isqi", name: "ISQI"},
  {slug: "icf", name: "ICF"},
  {slug: "iseb", name: "ISEB"},
  {slug: "icma", name: "ICMA"},
  {slug: "isilon", name: "Isilon"},
  {slug: "ibqh", name: "IBQH"},
  {slug: "iassc", name: "IASSC"},
  {slug: "infor", name: "Infor"},
  {slug: "infoblox", name: "Infoblox"},
  {slug: "imanet", name: "IMANET"},
  {slug: "infosys", name: "Infosys"},
  {slug: "iqn", name: "IQN"},
  {slug: "informatica", name: "Informatica"},
  {slug: "iapp", name: "IAPP"},
  {slug: "itil", name: "ITIL"},
  {slug: "istqb", name: "ISTQB"},
  { slug: "juniper", name: "Juniper" },
  {slug: "jumpcloud",name: "JumpCloud"},
  { slug: "linux-foundation", name: "Linux Foundation" },
  {slug: "lsi",name: "LSI"},
  {slug: "lsat",name: "LSAT"},
  {slug: "lotus",name: "Lotus"},
  {slug: "logical-operations",name: "Logical Operations"},
  {slug: "liferay",name: "Liferay"},
  {slug: "lenovo",name: "Lenovo"},
  {slug: "legato",name: "Legato"},
  {slug: "lpi", name: "LPI"},
  {slug: "microsoft", name:"Microsoft"},
  {slug: "mulesoft", name: "Mulesoft"},
  {slug: "mysql",name: "MySQL"},
  {slug: "mssc",name: "MSSC"},
  {slug: "msp",name: "MSP"},
  {slug: "mrcpuk",name: "MRCPUK"},
  {slug: "motorola-solutions",name: "Motorola Solutions"},
  {slug: "mongodb",name: "MongoDB"},
  {slug: "mikrotik",name: "MikroTik"},
  {slug: "micro-focus",name: "Micro Focus"},
  {slug: "medical-tests",name: "Medical Tests"},
  {slug: "mcdata",name: "McData"},
  {slug: "mcafee",name: "McAfee"},
  {slug: "magento",name: "Magento"},
  {slug: "mile2", name: "MILE2"},
  {slug: "ni", name: "NI"},
  {slug: "nokia", name: "Nokia"},
  {slug: "nvidia",name: "NVIDIA"},
  {slug: "nuage-networks",name: "Nuage Networks"},
  {slug: "nsca",name: "NSCA"},
  {slug: "novell",name: "Novell"},
  {slug: "nortel",name: "Nortel"},
  {slug: "nfpa",name: "NFPA"},
  {slug: "network-general",name: "Network General"},
  {slug: "netsuite",name: "NetSuite"},
  {slug: "netskope",name: "Netskope"},
  {slug: "nclex",name: "NCLEX"},
  {slug: "ncma",name: "NCMA"},
  {slug: "nbrc",name: "NBRC"},
  {slug: "nahq",name: "NAHQ"},
  {slug: "nahp",name: "NAHP"},
  {slug: "nacva",name: "NACVA"},
  {slug: "nabp",name: "NABP"},
  {slug: "nutanix", name: "Nutanix"},
  { slug: "oracle", name: "Oracle" },
  {slug: "omsb",name: "OMSB"},
  {slug: "omg",name: "OMG"},
  {slug: "okta",name: "Okta"},
  {slug: "oceg",name: "OCEG"},
  {slug: "outsystems",name: "OutSystems"},
  { slug: "palo-alto-networks", name: "Palo Alto Networks" },
  {slug: "prmia", name: "PRMIA"},
  {slug: "peoplecert", name: "PEOPLECERT"},
  {slug: "pecb",name: "PECB"},
  {slug: "pci",name: "PCI"},
  {slug: "paypal",name: "PayPal"},
  {slug: "pmi", name: "PMI"},
  {slug: "redhat", name: "RedHat"},
  {slug: "riverbed", name: "Riverbed"},
  {slug: "rsa", name: "RSA"},
  { slug: "salesforce", name: "Salesforce" },
  {slug: "scrum", name: "Scrum" },
  {slug: "sap" , name:"SAP"},
  {slug: "servicenow", name: "Servicenow"},
  {slug: "sailpoint", name: "SailPoint"},
  {slug: "symantec", name: "Symantec"},
  {slug: "splunk" , name: "Splunk"},
  {slug: "snowflake" , name: "Snowflake"},
  { slug: "the-open-group", name: "The Open Group" },
  { slug: "talend", name: "Talend" },
  { slug: "trend", name: "Trend" },
  { slug: "tibco", name: "Tibco" },
  { slug: "tia", name: "TIA" },
  { slug: "tableau", name: "Tableau" },
  { slug: "uipath", name: "UiPath" },
  { slug: "usmle", name: "USMLE" },
  { slug: "vmware", name: "VMware" },
  {slug: "veeam", name: "Veeam"},
  { slug: "vce", name: "VCE" },
  { slug: "veritas", name: "Veritas" },
];

export const EXAMS: Exam[] = examData.exams as Exam[];

export const getVendors = () => VENDORS;

export const getExamsByVendor = (vendor: VendorSlug): Exam[] =>
  EXAMS.filter((e) => e.vendor === vendor);

export const getVendorBySlug = (slug: string) =>
  VENDORS.find((v) => v.slug === slug);

export const getExamBySlug = (slug: string) =>
  EXAMS.find((e) => e.slug === slug);
