// lib/demoQuestions.ts
export type DemoQA = { id: number; question: string; answer: string };

export const demoQuestions: Record<string, DemoQA[]> = {
        "AZ-900": [
          {
            id: 1,
            question: `Your company has datacenters in Los Angeles and New York. 
      The company has a Microsoft Azure subscription. 
      You are configuring the two datacenters as geo-clustered sites for site resiliency. 
      You need to recommend an Azure storage redundancy option. 
      You have the following data storage requirements: 
      ✑ Data must be stored on multiple nodes. 
      ✑ Data must be stored on nodes in separate geographic locations. 
      ✑ Data can be read from the secondary location as well as from the primary location. 
      Which of the following Azure storage redundancy options should you recommend? 
      
      A. Geo-redundant storage 
      B. Read-only geo-redundant storage 
      C. Zone-redundant storage 
      D. Locally redundant storage`,
            answer: "B. Read-only geo-redundant storage",
          },
      
          {
            id: 2,
            question: `Your company's Azure subscription includes a Basic support plan. 
      They would like to request an assessment of an Azure environment's design from Microsoft. This is, however, not supported by the existing plan. 
      You want to make sure that the company subscribes to a support plan that allows this functionality, while keeping expenses to a minimum. 
      Solution: You recommend that the company subscribes to the Professional Direct support plan. 
      Does the solution meet the goal? 
      
      A. Yes 
      B. No`,
            answer: "B. No",
          },
      
          {
            id: 3,
            question: `You are tasked with deploying Azure virtual machines for your company. 
      You need to make use of the appropriate cloud deployment solution. 
      Solution: You should make use of Software as a Service (SaaS). 
      Does the solution meet the goal? 
      
      A. Yes 
      B. No`,
            answer: "B. No",
          },
      
          {
            id: 4,
            question: `You are tasked with deploying Azure virtual machines for your company. 
      You need to make use of the appropriate cloud deployment solution. 
      Solution: You should make use of Platform as a Service (PaaS). 
      Does the solution meet the goal? 
      
      A. Yes 
      B. No`,
            answer: "B. No",
          },
      
          {
            id: 5,
            question: `You are tasked with deploying Azure virtual machines for your company. 
      You need to make use of the appropriate cloud deployment solution. 
      Solution: You should make use of Infrastructure as a Service (IaaS). 
      Does the solution meet the goal? 
      
      A. Yes 
      B. No`,
            answer: "A. Yes",
          },
      
          {
            id: 6,
            question: `Your developers have created 10 web applications that must be host on Azure. 
      You need to determine which Azure web tier plan to host the web apps. The web tier plan must meet the following requirements: 
      ✑ The web apps will use custom domains. 
      ✑ The web apps each require 10 GB of storage. 
      ✑ The web apps must each run in dedicated compute instances. 
      ✑ Load balancing between instances must be included. 
      ✑ Costs must be minimized. 
      Which web tier plan should you use? 
      
      A. Standard 
      B. Basic 
      C. Free 
      D. Shared`,
            answer: "A. Standard",
          },
      
          {
            id: 7,
            question: `You are planning to migrate a company to Azure. Each of the company's numerous divisions will have an administrator in place to manage the Azure resources used by their respective division. 
      You want to make sure that the Azure deployment you employ allows for Azure to be segmented for the divisions, while keeping administrative effort to a minimum. 
      Solution: You plan to make use of several Azure Active Directory (Azure AD) directories. 
      Does the solution meet the goal? 
      
      A. Yes 
      B. No`,
            answer: "B. No",
          },
      
          {
            id: 8,
            question: `Your developers have created a portal web app for users in the Miami branch office. The web app will be publicly accessible and used by the Miami users to retrieve customer and product information. The web app is currently running in an on-premises test environment. 
      You plan to host the web app on Azure. 
      You need to determine which Azure web tier plan to host the web app. The web tier plan must meet the following requirements: 
      ✑ The website will use the miami.weyland.com URL. 
      ✑ The website will be deployed to two instances. 
      ✑ SSL support must be included. 
      ✑ The website requires 12 GB of storage. 
      ✑ Costs must be minimized. 
      Which web tier plan should you use? 
      
      A. Standard 
      B. Basic 
      C. Free 
      D. Shared`,
            answer: "A. Standard",
          },
      
          {
            id: 9,
            question: `Your company is planning to migrate all their virtual machines to an Azure pay-as-you-go subscription. The virtual machines are currently hosted on the Hyper-V hosts in a data center. 
      You are required make sure that the intended Azure solution uses the correct expenditure model. 
      Solution: You should recommend the use of the elastic expenditure model. 
      Does the solution meet the goal? 
      
      A. Yes 
      B. No`,
            answer: "B. No",
          },
      
          {
            id: 10,
            question: `You are tasked with deploying a critical LOB application, which will be installed on a virtual machine, to Azure. 
      You are informed that the application deployment strategy should allow for a guaranteed availability of 99.99 percent. You need to make sure that the strategy requires as little virtual machines and availability zones as possible. 
      Solution: You include one virtual machine and two availability zones in your strategy. 
      Does the solution meet the goal? 
      
      A. Yes 
      B. No`,
            answer: "B. No",
          },
        ],
       
//   "AZ-104": [
//     { id: 1, question: "Which tool manages Azure via command line?", answer: "Azure CLI" },
//   ],
};
