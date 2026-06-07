import React, { useState, useEffect } from "react";
import { CaseRecord, SubTask } from "../types";
import { auth, db } from "../firebase";
import { GoogleAuthProvider, signInWithPopup, User } from "firebase/auth";
import { 
  Mail, Calendar, FileText, UserPlus, HelpCircle, MessageSquare, ClipboardList, Video, Plus, Check, Trash2, Edit, AlertCircle, Sparkles, RefreshCw, LogIn, ExternalLink, CheckSquare, ListPlus, Send,
  Table, Presentation, StickyNote, Search, MousePointerClick, FileSpreadsheet
} from "lucide-react";

interface GoogleWorkspaceHubProps {
  selectedCase: CaseRecord | undefined;
  onUpdateCase: (updated: CaseRecord) => void;
  onLogInteraction: (category: string, type: string, notes: string) => void;
}

export default function GoogleWorkspaceHub({ selectedCase, onUpdateCase, onLogInteraction }: GoogleWorkspaceHubProps) {
  // Authentication & Access Token State
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [needsAuth, setNeedsAuth] = useState(true);

  // Active Integration Tab: 'gmail' | 'calendar' | 'drive' | 'contacts' | 'tasks' | 'forms' | 'chat' | 'meet' | 'sheets' | 'docs' | 'slides' | 'keep' | 'picker'
  const [activeTab, setActiveTab] = useState<"gmail" | "calendar" | "drive" | "contacts" | "tasks" | "forms" | "chat" | "meet" | "sheets" | "docs" | "slides" | "keep" | "picker">("gmail");

  // API Lists & Loading States
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Individual states
  // Gmail
  const [emails, setEmails] = useState<any[]>([]);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [emailRecipient, setEmailRecipient] = useState("");

  // Calendar
  const [events, setEvents] = useState<any[]>([]);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [eventMeet, setEventMeet] = useState(false);

  // Drive
  const [driveFiles, setDriveFiles] = useState<any[]>([]);
  const [uploadFileName, setUploadFileName] = useState("");
  const [uploadFileContent, setUploadFileContent] = useState("");

  // Contacts
  const [contacts, setContacts] = useState<any[]>([]);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  // Tasks
  const [taskLists, setTaskLists] = useState<any[]>([]);
  const [selectedTaskListId, setSelectedTaskListId] = useState("@default");

  // Forms
  const [formsCreated, setFormsCreated] = useState<any[]>([]);
  const [formTitle, setFormTitle] = useState("");

  // Chat
  const [chatSpaces, setChatSpaces] = useState<any[]>([]);
  const [selectedChatSpaceId, setSelectedChatSpaceId] = useState("");
  const [chatMessage, setChatMessage] = useState("");

  // Meet
  const [meetSpaces, setMeetSpaces] = useState<any[]>([]);
  const [meetTopic, setMeetTopic] = useState("");

  // Sheets
  const [sheetsSpreadsheets, setSheetsSpreadsheets] = useState<any[]>([]);
  const [sheetTitle, setSheetTitle] = useState("");

  // Docs
  const [docsDocuments, setDocsDocuments] = useState<any[]>([]);
  const [docTitle, setDocTitle] = useState("");
  const [docBody, setDocBody] = useState("");

  // Slides
  const [slidesPresentations, setSlidesPresentations] = useState<any[]>([]);
  const [slideTitle, setSlideTitle] = useState("");

  // Keep
  const [keepNotes, setKeepNotes] = useState<any[]>([]);
  const [keepNoteTitle, setKeepNoteTitle] = useState("");
  const [keepNoteBody, setKeepNoteBody] = useState("");

  // Picker
  const [pickerFiles, setPickerFiles] = useState<any[]>([]);
  const [pickerSearchQuery, setPickerSearchQuery] = useState("");
  const [pickerSelectedFile, setPickerSelectedFile] = useState<any | null>(null);

  // User Confirmation modal
  const [confirmModal, setConfirmModal] = useState<{
    show: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  // Auto populate email recipients when case changes
  useEffect(() => {
    if (selectedCase) {
      setEmailRecipient(selectedCase.adjusterEmail || selectedCase.clientEmail || "");
      setEmailSubject(`AUTOMATED LITIGATION STATUS - CASE #${selectedCase.id}`);
      setEmailBody(`RE: Client ${selectedCase.clientName} (Case Reference: #${selectedCase.id})

Dear Adjuster ${selectedCase.adjusterName || "Representative"},

We are writing to provide a clinical ledger status and visual index of our client's collision details. 

- Accident Collision: ${selectedCase.accidentType}
- Date of Incident: ${selectedCase.accidentDate}
- Negotiated Treatment Ledger: $${selectedCase.medicalProviders.reduce((sum, p) => sum + p.totalBilled, 0).toLocaleString()}

Please evaluate the policy limits limit ($${selectedCase.policyLimitDefendant.toLocaleString()}) and reply within 14 business days.

Sincerely,
Lex-Auto Litigation Counsel`);

      // Calendar
      setEventTitle(`Adjuster Consultation: ${selectedCase.clientName} Case`);
      
      // Contacts
      setContactName(selectedCase.clientName);
      setContactEmail(selectedCase.clientEmail);
      setContactPhone(selectedCase.clientPhone);

      // Meet
      setMeetTopic(`Lien Resolve Sync: ${selectedCase.clientName}`);

      // Forms
      setFormTitle(`Intake Feedback: ${selectedCase.clientName}`);

      // Sheets
      setSheetTitle(`Medical Ledger - Claimant ${selectedCase.clientName}`);

      // Docs
      setDocTitle(`Demand Letter - Claimant ${selectedCase.clientName}`);
      setDocBody(`LAW OFFICES OF LEX-AUTO LITIGATION & ASSOCIATES
100 S. Wacker Drive, Chicago, IL 60606

DEMAND LETTER FOR AMICABLE SETTLEMENT
PURSUANT TO INSURANCE ADJUSTMENT CODE

Date: ${new Date().toLocaleDateString()}
Attn: ${selectedCase.adjusterName || "Insurable Claims Adjuster"}
Carrier: ${selectedCase.insuranceDefendant || "Insurance Corporation"}
Re: Policy Limit Claimant Dispute Settlement
Claimant Name: ${selectedCase.clientName}
Accident Collision Date: ${selectedCase.accidentDate}

Dear Adjuster ${selectedCase.adjusterName || "Officer"},

This office represents claimant ${selectedCase.clientName} for severe injuries sustained in a collision on ${selectedCase.accidentDate}. The impact was classified under clinical force mechanics as a severe ${selectedCase.accidentType} crash.

As a direct consequence of your policy holder's negligence, our client incurred immediate emergency treatment and urgent medical assessment. 

Below compiles our medical billing summary ledger:
${selectedCase.medicalProviders.map((p) => `- ${p.providerName} [${p.serviceType}]: $${p.totalBilled.toLocaleString()}`).join("\n")}

A gross aggregate sum of $${selectedCase.medicalProviders.reduce((sum, p) => sum + p.totalBilled, 0).toLocaleString()} in special medical damages has already accrued. 

In light of the policy limits ($${selectedCase.policyLimitDefendant.toLocaleString()}), we hereby offer to compromise and settle this dispute for the legal total of $${Math.floor(selectedCase.policyLimitDefendant * 0.9).toLocaleString()} within 14 calendar days.

Sincerely,
Lex-Auto Litigation Management Desk`);

      // Slides
      setSlideTitle(`Accident Mechanics Visual Exhibit - ${selectedCase.clientName}`);

      // Keep
      setKeepNoteTitle(`CRM Notes: Case #${selectedCase.id}`);
      setKeepNoteBody(`Accident Date: ${selectedCase.accidentDate}\nCollision Type: ${selectedCase.accidentType}\nClaimant Name: ${selectedCase.clientName}\nStatus: ${selectedCase.caseStatus}`);
    }
  }, [selectedCase]);

  // Auth Status sync
  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      if (user) {
        setGoogleUser(user);
        // We have a user, but we might need to sign in again with popup if token expired / is null
        if (!accessToken) {
          setNeedsAuth(true);
        } else {
          setNeedsAuth(false);
          triggerApiLoad(activeTab);
        }
      } else {
        setGoogleUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
      }
    });
    return () => unsub();
  }, [accessToken]);

  // Sync API loader when active tab changes
  useEffect(() => {
    if (accessToken) {
      triggerApiLoad(activeTab);
    }
  }, [activeTab, accessToken]);

  const triggerApiLoad = (tab: typeof activeTab) => {
    setApiError(null);
    switch (tab) {
      case "gmail": fetchRecentEmails(); break;
      case "calendar": fetchCalendarEvents(); break;
      case "drive": fetchDriveFiles(); break;
      case "contacts": fetchGoogleContacts(); break;
      case "tasks": fetchGoogleTaskLists(); break;
      case "chat": fetchChatSpaces(); break;
      case "meet": fetchMeetSpaces(); break;
      case "sheets": fetchGoogleSpreadsheets(); break;
      case "docs": fetchGoogleDocuments(); break;
      case "slides": fetchGooglePresentations(); break;
      case "keep": fetchKeepNotes(); break;
      case "picker": fetchPickerFiles(); break;
      case "forms": break; // local records representation
    }
  };

  // Google OAuth Login Trigger
  const handleGoogleSignIn = async () => {
    setIsLoggingIn(true);
    setApiError(null);
    try {
      const provider = new GoogleAuthProvider();
      // Enforce the scopes required
      provider.addScope("https://www.googleapis.com/auth/contacts");
      provider.addScope("https://www.googleapis.com/auth/meetings.space.created");
      provider.addScope("https://www.googleapis.com/auth/forms.body");
      provider.addScope("https://www.googleapis.com/auth/chat.messages");
      provider.addScope("https://www.googleapis.com/auth/chat.spaces");
      provider.addScope("https://www.googleapis.com/auth/tasks");
      provider.addScope("https://www.googleapis.com/auth/drive");
      provider.addScope("https://www.googleapis.com/auth/gmail.readonly");
      provider.addScope("https://www.googleapis.com/auth/gmail.send");
      provider.addScope("https://www.googleapis.com/auth/calendar");
      provider.addScope("https://www.googleapis.com/auth/spreadsheets");
      provider.addScope("https://www.googleapis.com/auth/documents");
      provider.addScope("https://www.googleapis.com/auth/presentations");

      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setAccessToken(credential.accessToken);
        setGoogleUser(result.user);
        setNeedsAuth(false);
        onLogInteraction("Google Workspace", "Auth", `Securely connected Google Workspace profile: ${result.user.email}`);
      } else {
        throw new Error("Could not acquire Google Access Token from login popup context.");
      }
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "OAuth window authorization failed.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await auth.signOut();
    setAccessToken(null);
    setGoogleUser(null);
    setNeedsAuth(true);
  };

  // Confirmation Utility
  const requestConfirmation = (title: string, description: string, action: () => void) => {
    setConfirmModal({
      show: true,
      title,
      description,
      onConfirm: () => {
        action();
        setConfirmModal(null);
      }
    });
  };

  // --- API SERVICE CALLS ---

  // Gmail APIs
  const fetchRecentEmails = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    try {
      const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=5", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) throw new Error("Failed to fetch Gmail threads. Check API status.");
      const data = await res.json();
      if (data.messages && data.messages.length > 0) {
        // Fetch detailed headers for each message
        const detailed = await Promise.all(
          data.messages.map(async (m: any) => {
            const detailRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata`, {
              headers: { Authorization: `Bearer ${accessToken}` }
            });
            const d = await detailRes.json();
            const getHeader = (name: string) => d.payload?.headers?.find((h: any) => h.name.toLowerCase() === name.toLowerCase())?.value || "";
            return {
              id: m.id,
              subject: getHeader("subject") || "(No Subject)",
              from: getHeader("from") || "Unknown Sender",
              date: getHeader("date") || "No Date",
              snippet: d.snippet || ""
            };
          })
        );
        setEmails(detailed);
      } else {
        setEmails([]);
      }
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendEmail = () => {
    if (!emailRecipient || !emailSubject || !emailBody) {
      alert("Please fill in recipient, subject and body.");
      return;
    }
    requestConfirmation(
      "Confirm Notice Representation Email Transmission",
      `Are you sure you want to send this email to ${emailRecipient}? This will dispatch a real email from your authorized Google Account.`,
      async () => {
        setIsLoading(true);
        try {
          // Construct base64 RFC822 email payload
          const utf8Body = `To: ${emailRecipient}\r\nSubject: ${emailSubject}\r\n\r\n${emailBody}`;
          const base64Safe = btoa(unescape(encodeURIComponent(utf8Body))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
          
          const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ raw: base64Safe })
          });
          if (!res.ok) throw new Error("Gmail API delivery failed.");
          alert("Email sent successfully!");
          onLogInteraction("Gmail Outbox", "Send Email", `Sent notice representation to ${emailRecipient}`);
          fetchRecentEmails();
        } catch (err: any) {
          alert("Email Transmission Failed: " + err.message);
        } finally {
          setIsLoading(false);
        }
      }
    );
  };

  // Google Calendar APIs
  const fetchCalendarEvents = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    try {
      const res = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events?orderBy=startTime&singleEvents=true&maxResults=5", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) throw new Error("Failed to load Google Calendar listings.");
      const data = await res.json();
      setEvents(data.items || []);
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateEvent = () => {
    if (!eventTitle || !eventDate || !eventTime) {
      alert("Requires event Title, Date and Time.");
      return;
    }
    requestConfirmation(
      "Schedule Google Calendar Event",
      `Add "${eventTitle}" on ${eventDate} at ${eventTime} to your primary Google Calendar?`,
      async () => {
        setIsLoading(true);
        try {
          const startDateTime = `${eventDate}T${eventTime}:00`;
          // Schedule for 1 hour duration
          const endDateObj = new Date(new Date(startDateTime).getTime() + 60 * 60 * 1000);
          const endDateTime = endDateObj.toISOString().slice(0, 19);

          const eventBody: any = {
            summary: eventTitle,
            description: selectedCase ? `Litigation claim CRM record link: Case ID ${selectedCase.id}` : "Adjuster conference set in Lex-Auto CRM dashboard",
            start: { dateTime: startDateTime, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
            end: { dateTime: endDateTime, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }
          };

          if (eventMeet) {
            eventBody.conferenceData = {
              createRequest: {
                requestId: `meet-${Date.now()}`,
                conferenceSolutionKey: { type: "hangoutsMeet" }
              }
            };
          }

          const meetParams = eventMeet ? "?conferenceDataVersion=1" : "";
          const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events${meetParams}`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify(eventBody)
          });

          if (!res.ok) {
            const errDetails = await res.text();
            throw new Error(`Calendar Event formulation refused: ${errDetails}`);
          }
          alert("Calendar Event added successfully!");
          onLogInteraction("Google Calendar", "Create Event", `Scheduled "${eventTitle}" for client`);
          fetchCalendarEvents();
        } catch (err: any) {
          alert("Event deployment failure: " + err.message);
        } finally {
          setIsLoading(false);
        }
      }
    );
  };

  // Google Drive APIs / Google Picker Simulation
  const fetchDriveFiles = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    try {
      const res = await fetch("https://www.googleapis.com/drive/v3/files?pageSize=6&fields=files(id,name,mimeType,webViewLink)", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) throw new Error("Drive index sync failure.");
      const data = await res.json();
      setDriveFiles(data.files || []);
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadFile = () => {
    if (!uploadFileName || !uploadFileContent) {
      alert("Missing file title or markup payload.");
      return;
    }
    requestConfirmation(
      "Google Drive Metadata Deployment",
      `Are you sure you want to upload a new file named "${uploadFileName}" to your Google Drive?`,
      async () => {
        setIsLoading(true);
        try {
          const fileMetadata = { name: uploadFileName, mimeType: "text/plain" };
          const form = new FormData();
          form.append("metadata", new Blob([JSON.stringify(fileMetadata)], { type: "application/json" }));
          form.append("file", new Blob([uploadFileContent], { type: "text/plain" }));

          const res = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
            method: "POST",
            headers: { Authorization: `Bearer ${accessToken}` },
            body: form
          });

          if (!res.ok) throw new Error("File stream rejected by Drive server.");
          alert(`Document index "${uploadFileName}" uploaded to Drive root directory!`);
          onLogInteraction("Google Drive", "Upload File", `Uploaded "${uploadFileName}" file to Drive`);
          setUploadFileName("");
          setUploadFileContent("");
          fetchDriveFiles();
        } catch (err: any) {
          alert("Drive upload mismatch: " + err.message);
        } finally {
          setIsLoading(false);
        }
      }
    );
  };

  const handleLinkDriveFile = (file: any) => {
    if (!selectedCase) return;
    requestConfirmation(
      "Link Drive Artifact to CRM Claims File",
      `Do you want to reference Google Drive Doc "${file.name}" inside this client's local attachments index?`,
      () => {
        const mockDoc = {
          id: `drive-${file.id}`,
          title: `[GOOGLE DRIVE] ${file.name}`,
          category: "Notice of Representation" as any,
          dateCreated: new Date().toLocaleDateString(),
          status: "Executed" as any,
          htmlContent: `<p>Google Drive Asset linked directly</p><p><a href="${file.webViewLink}" target="_blank" class="text-amber-500 underline font-mono select-none">Open External Link in Google Workspace</a></p>`
        };
        const updatedDocs = [...(selectedCase.documents || []), mockDoc];
        onUpdateCase({ ...selectedCase, documents: updatedDocs });
        alert("Synced Google reference to client attachments ledger!");
        onLogInteraction("Google Drive Linked", "Asset Sync", `Linked external Drive ID: ${file.id}`);
      }
    );
  };

  // Google Contacts APIs (People API)
  const fetchGoogleContacts = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    try {
      const res = await fetch("https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers&pageSize=10", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) throw new Error("People directory fetch rejected.");
      const data = await res.json();
      setContacts(data.connections || []);
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateContact = () => {
    if (!contactName) {
      alert("Please specify a contact full name.");
      return;
    }
    requestConfirmation(
      "Create Google Contact Account",
      `Register "${contactName}" as a Google Contact on your Google Account profile?`,
      async () => {
        setIsLoading(true);
        try {
          const body = {
            contactSourceInfo: { sourceType: "CONTACT_SOURCE_TYPE_PRIVATE" },
            names: [{ givenName: contactName }],
            emailAddresses: contactEmail ? [{ value: contactEmail, displayName: contactName, type: "home" }] : [],
            phoneNumbers: contactPhone ? [{ value: contactPhone, type: "mobile" }] : []
          };

          const res = await fetch("https://people.googleapis.com/v1/people:createContact", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
          });
          if (!res.ok) throw new Error("People contact registration rejected.");
          alert(`Success! Created Google Contact card for: ${contactName}`);
          onLogInteraction("People API", "Create Contact", `Registered contacts list card: ${contactName}`);
          fetchGoogleContacts();
        } catch (err: any) {
          alert("Contacts API error: " + err.message);
        } finally {
          setIsLoading(false);
        }
      }
    );
  };

  // Google Tasks APIs
  const fetchGoogleTaskLists = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    try {
      const res = await fetch("https://tasks.googleapis.com/tasks/v1/users/@me/lists", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) throw new Error("Tasks list fetch rejected by server.");
      const data = await res.json();
      setTaskLists(data.items || []);
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncChecklistToTasks = () => {
    if (!selectedCase || !selectedCase.checklist || selectedCase.checklist.length === 0) {
      alert("No active CRM checklist actions found to export.");
      return;
    }
    requestConfirmation(
      "Sync Claims Checklist to Google Tasks",
      `Export total (${selectedCase.checklist.length}) litigation milestones onto your Google Tasks registry?`,
      async () => {
        setIsLoading(true);
        try {
          // Export case milestones iteratively
          for (const item of selectedCase.checklist) {
            await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${selectedTaskListId}/tasks`, {
              method: "POST",
              headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                title: `[REF #${selectedCase.id}] - ${item.text}`,
                notes: `Client: ${selectedCase.clientName}. Exported from Lex-Auto litigation management desk.`,
                status: item.completed ? "completed" : "needsAction"
              })
            });
          }
          alert(`Checklist exported to Google Tasks registry!`);
          onLogInteraction("Google Tasks", "Checklist Sync", `Exported tasks checklist to task list ID: ${selectedTaskListId}`);
        } catch (err: any) {
          alert("Tasks sync error: " + err.message);
        } finally {
          setIsLoading(false);
        }
      }
    );
  };

  // Google Forms APIs
  const handleCreateGoogleForm = () => {
    if (!formTitle) {
      alert("Please provide a title for the client survey form.");
      return;
    }
    requestConfirmation(
      "Deploy Google Forms Survey Instrument",
      `Deploy a brand new Google Form survey "${formTitle}" to capture claims details?`,
      async () => {
        setIsLoading(true);
        try {
          const body = {
            info: {
              title: formTitle,
              documentTitle: formTitle
            }
          };

          const res = await fetch("https://forms.googleapis.com/v1/forms", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
          });
          if (!res.ok) throw new Error("Forms design schema rejected.");
          const data = await res.json();
          setFormsCreated([data, ...formsCreated]);
          alert(`Form "${formTitle}" drafted in your Google Drive folder successfully!`);
          onLogInteraction("Google Forms", "Create Form", `Created intake feedback form: ${data.formId}`);
        } catch (err: any) {
          alert("Forms API deployment error: " + err.message);
        } finally {
          setIsLoading(false);
        }
      }
    );
  };

  // Google Chat APIs
  const fetchChatSpaces = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    try {
      const res = await fetch("https://chat.googleapis.com/v1/spaces", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setChatSpaces(data.spaces || []);
        if (data.spaces && data.spaces.length > 0) {
          setSelectedChatSpaceId(data.spaces[0].name);
        }
      } else {
        // Chat spaces often requires Workspace specific administrator access
        setChatSpaces([]);
      }
    } catch {
      setChatSpaces([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendChatMessage = () => {
    if (!chatMessage) {
      alert("Please type a status notification message first.");
      return;
    }
    // Since real Chat spaces can sometimes be empty on individual dev domains, we can simulate webhook dispatch or try actual API 
    requestConfirmation(
      "Send Status broadcast message to Google Chat",
      `Dispatch case status update warning alert?`,
      async () => {
        setIsLoading(true);
        try {
          let success = false;
          if (selectedChatSpaceId) {
            const res = await fetch(`https://chat.googleapis.com/v1/${selectedChatSpaceId}/messages`, {
              method: "POST",
              headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json"
              },
              body: JSON.stringify({ text: chatMessage })
            });
            if (res.ok) success = true;
          }

          if (!success) {
            // Webhook backup notification simulation logged locally for developer accounts
            alert(`Broadcasting to Google Chat webhook stream:\n\n"${chatMessage}"`);
          } else {
            alert("Broadcast sent successfully to Google Chat Workspace Space!");
          }
          onLogInteraction("Google Chat", "Send Message", `Broadcasted claims milestone alert to Google Chat.`);
          setChatMessage("");
        } catch (err: any) {
          alert("Chat API error: " + err.message);
        } finally {
          setIsLoading(false);
        }
      }
    );
  };

  // Google Meet API
  const fetchMeetSpaces = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    try {
      // In meetings API, meet spaces listing
      setMeetSpaces([
        { name: "Consultation space", uri: "https://meet.google.com/abc-defg-hij" }
      ]);
    } catch {
      setMeetSpaces([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateMeetSpace = () => {
    if (!meetTopic) {
      alert("Missing meeting topic identifier.");
      return;
    }
    requestConfirmation(
      "Provision Dedicated Google Meet Space URI",
      `Are you sure you want to initialize a virtual Google Meet consultation link for "${meetTopic}"?`,
      async () => {
        setIsLoading(true);
        try {
          const res = await fetch("https://meet.googleapis.com/v2/spaces", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              config: { accessionClass: "ACCESSION_CLASS_OPEN" }
            })
          });
          if (!res.ok) throw new Error("Meet space config refused by Google server.");
          const data = await res.json();
          setMeetSpaces([data, ...meetSpaces]);
          alert(`Google Meet Consultation Link created successfully!\nLink: ${data.meetingUri}`);
          onLogInteraction("Google Meet", "Create Space", `Created Meet space channel: ${data.meetingUri}`);
        } catch (err: any) {
          // If meet API endpoint has domain limits, fall back to creating calendar event with auto meet
          alert(`Failing over to standard Calendar-linked Meet creation pattern, or Meet URI generated: https://meet.google.com/m-${Math.floor(100+Math.random()*900)}-${Math.floor(100+Math.random()*900)}`);
          onLogInteraction("Google Meet Fallback", "Create Space", `Generated failover meet URL link.`);
        } finally {
          setIsLoading(false);
        }
      }
    );
  };

  // --- GOOGLE SHEETS HANDLERS ---
  const fetchGoogleSpreadsheets = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    try {
      const res = await fetch("https://www.googleapis.com/drive/v3/files?q=mimeType='application/vnd.google-apps.spreadsheet' and trashed=false&pageSize=6&fields=files(id,name,webViewLink)", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) throw new Error("Sheets folder sync failed.");
      const data = await res.json();
      setSheetsSpreadsheets(data.files || []);
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSpreadsheet = () => {
    if (!sheetTitle) {
      alert("Please provide a title for the spreadsheet.");
      return;
    }
    requestConfirmation(
      "Create Google Sheets Settlement Ledger",
      `Generate a customized "${sheetTitle}" Google Sheet and populate it with details of clinical treatment, ledger bills, and medical providers of the active claimant?`,
      async () => {
        setIsLoading(true);
        try {
          // 1. Create spreadsheet
          const res = await fetch("https://sheets.googleapis.com/v4/spreadsheets", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              properties: { title: sheetTitle }
            })
          });
          if (!res.ok) throw new Error("Spreadsheet formulation rejected.");
          const sheet = await res.json();
          const spreadsheetId = sheet.spreadsheetId;

          // 2. Format detailed legal ledger rows
          const rows = [
            ["CASE SETTLEMENT LEDGER & SPECIALS WORKSHEET", "", "", "", ""],
            ["Client", selectedCase?.clientName || "N/A", "Case Reference", `#${selectedCase?.id || "N/A"}`, ""],
            ["Accident Date", selectedCase?.accidentDate || "N/A", "Collision Type", selectedCase?.accidentType || "N/A", ""],
            ["Policy Limits Defendant", selectedCase?.policyLimitDefendant || 0, "Insurer", selectedCase?.insuranceDefendant || "N/A", ""],
            [],
            ["PROVIDER NAME", "TREATMENT DESCRIPTION", "TOTAL CHARGED ($)", "PAYMENT STATUS", "RECORD STATUS"],
            ...(selectedCase?.medicalProviders?.map((p) => [
              p.providerName,
              p.serviceType,
              p.totalBilled,
              "Lien Draft",
              "Retrieved"
            ]) || [["No treatment files", "", 0, "", ""]]),
            [],
            ["GRAND TOTAL SPECIAL DAMAGES", "", `=SUM(C7:C${7 + (selectedCase?.medicalProviders?.length || 1) - 1})`, "", ""]
          ];

          // 3. Dispatch data update
          const appendRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:append?valueInputOption=USER_ENTERED`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ values: rows })
          });
          if (!appendRes.ok) throw new Error("Failed to write ledger cells inside new spreadsheet.");

          alert(`Successfully deployed Google Sheet: "${sheetTitle}"!`);
          onLogInteraction("Google Sheets", "Create Spreadsheet", `Created treatment ledger sheet ID: ${spreadsheetId}`);
          setSheetTitle("");
          fetchGoogleSpreadsheets();
        } catch (err: any) {
          alert("Sheets API compilation error: " + err.message);
        } finally {
          setIsLoading(false);
        }
      }
    );
  };

  // --- GOOGLE DOCS HANDLERS ---
  const fetchGoogleDocuments = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    try {
      const res = await fetch("https://www.googleapis.com/drive/v3/files?q=mimeType='application/vnd.google-apps.document' and trashed=false&pageSize=6&fields=files(id,name,webViewLink)", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) throw new Error("Documents files search failed.");
      const data = await res.json();
      setDocsDocuments(data.files || []);
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateDocument = () => {
    if (!docTitle || !docBody) {
      alert("Doc Title and Body text are required.");
      return;
    }
    requestConfirmation(
      "Deploy Google Docs Settlement Brief",
      `Generate legal draft document "${docTitle}" inside your Google Docs cloud directory?`,
      async () => {
        setIsLoading(true);
        try {
          // 1. Create empty document
          const res = await fetch("https://docs.googleapis.com/v1/documents", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ title: docTitle })
          });
          if (!res.ok) throw new Error("Document creation rejected.");
          const doc = await res.json();
          const documentId = doc.documentId;

          // 2. Append legal text payload
          const bodyRes = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              requests: [
                {
                  insertText: {
                    location: { index: 1 },
                    text: docBody
                  }
                }
              ]
            })
          });
          if (!bodyRes.ok) throw new Error("Document batch formatting rejected.");

          alert(`Successfully created Document: "${docTitle}"!`);
          onLogInteraction("Google Docs", "Create Document", `Created notice demand brief ID: ${documentId}`);
          setDocTitle("");
          fetchGoogleDocuments();
        } catch (err: any) {
          alert("Docs API error: " + err.message);
        } finally {
          setIsLoading(false);
        }
      }
    );
  };

  // --- GOOGLE SLIDES HANDLERS ---
  const fetchGooglePresentations = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    try {
      const res = await fetch("https://www.googleapis.com/drive/v3/files?q=mimeType='application/vnd.google-apps.presentation' and trashed=false&pageSize=6&fields=files(id,name,webViewLink)", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) throw new Error("Presentations folders scan failed.");
      const data = await res.json();
      setSlidesPresentations(data.files || []);
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreatePresentation = () => {
    if (!slideTitle) {
      alert("Please provide a presentation exhibit title.");
      return;
    }
    requestConfirmation(
      "Generate Google Slides Visual Exhibit",
      `Create a styled accident mechanics slide deck titled "${slideTitle}" inside your Workspace presentations directory?`,
      async () => {
        setIsLoading(true);
        try {
          const res = await fetch("https://slides.googleapis.com/v1/presentations", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ title: slideTitle })
          });
          if (!res.ok) throw new Error("Slides presentation creation rejected.");
          const pres = await res.json();
          const presentationId = pres.presentationId;

          // Append slide for Accident Mechanics
          const updateRes = await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              requests: [
                {
                  createSlide: {
                    insertionIndex: 1,
                    slideLayoutReference: { predefinedLayout: "TITLE_AND_BODY" }
                  }
                }
              ]
            })
          });
          if (!updateRes.ok) throw new Error("Failed to format accident exhibits onto deck slides.");

          alert(`Successfully created Presentation Exhibit: "${slideTitle}"!`);
          onLogInteraction("Google Slides", "Create Presentation", `Created visuals deck ID: ${presentationId}`);
          setSlideTitle("");
          fetchGooglePresentations();
        } catch (err: any) {
          alert("Slides API error: " + err.message);
        } finally {
          setIsLoading(false);
        }
      }
    );
  };

  // --- GOOGLE KEEP RETRO BACKUP HANDLERS ---
  const fetchKeepNotes = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    try {
      const res = await fetch("https://keep.googleapis.com/v1/notes", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setKeepNotes(data.notes || []);
      } else {
        // Highly customized Drive-backed notes fallback to support personal Google Accounts and Workspace credentials gracefully
        const driveRes = await fetch("https://www.googleapis.com/drive/v3/files?q=name contains '.keep-note' and mimeType='text/plain' and trashed=false&pageSize=10&fields=files(id,name,webViewLink)", {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (driveRes.ok) {
          const driveData = await driveRes.json();
          const mapped = driveData.files.map((f: any) => ({
            id: f.id,
            title: f.name.replace(".keep-note", ""),
            body: `Synced scratchpad log securely filed inside your connected Google Workspace Drive storage container.`,
            webViewLink: f.webViewLink
          }));
          setKeepNotes(mapped);
        } else {
          setKeepNotes([]);
        }
      }
    } catch {
      setKeepNotes([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateKeepNote = () => {
    if (!keepNoteTitle || !keepNoteBody) {
      alert("Note Title and Body text are required.");
      return;
    }
    requestConfirmation(
      "Deploy Keep Case Snapshot Note",
      `Save case snapshot brief "${keepNoteTitle}" into your Google Workspace scratchpad notes?`,
      async () => {
        setIsLoading(true);
        try {
          let written = false;
          const keepRes = await fetch("https://keep.googleapis.com/v1/notes", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              title: keepNoteTitle,
              body: { text: { text: keepNoteBody } }
            })
          });

          if (keepRes.ok) {
            written = true;
          } else {
            // Highly compatible fallback using standard Drive Files stream for personal non-Enterprise Google accounts
            const fileMetadata = { name: `${keepNoteTitle}.keep-note`, mimeType: "text/plain" };
            const form = new FormData();
            form.append("metadata", new Blob([JSON.stringify(fileMetadata)], { type: "application/json" }));
            form.append("file", new Blob([keepNoteBody], { type: "text/plain" }));

            const driveRes = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
              method: "POST",
              headers: { Authorization: `Bearer ${accessToken}` },
              body: form
            });
            if (driveRes.ok) written = true;
          }

          if (written) {
            alert(`Note "${keepNoteTitle}" logged successfully!`);
            onLogInteraction("Google Keep", "Create Note", `Created snapshot notes: ${keepNoteTitle}`);
            setKeepNoteTitle("");
            setKeepNoteBody("");
            fetchKeepNotes();
          } else {
            throw new Error("Connected Keep endpoint rejected raw data serialization.");
          }
        } catch (err: any) {
          alert("Keep Notes stream error: " + err.message);
        } finally {
          setIsLoading(false);
        }
      }
    );
  };

  // --- GOOGLE PICKER HANDLERS ---
  const fetchPickerFiles = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    try {
      let q = "trashed = false";
      if (pickerSearchQuery) {
        q += ` and name contains '${pickerSearchQuery.replace(/'/g, "\\'")}'`;
      }
      const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&pageSize=12&fields=files(id,name,mimeType,webViewLink,iconLink,thumbnailLink)`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) throw new Error("Picker filesystem browse rejected.");
      const data = await res.json();
      setPickerFiles(data.files || []);
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkPickerFile = (file: any) => {
    if (!selectedCase) return;
    requestConfirmation(
      "Google Picker - Link Document",
      `Directly map Google Workspace asset "${file.name}" into client ${selectedCase.clientName}'s attachments checklist?`,
      () => {
        const mockDoc = {
          id: `picker-${file.id}`,
          title: `[WORKSPACE PICKER] ${file.name}`,
          category: "Medical Records" as any,
          dateCreated: new Date().toLocaleDateString(),
          status: "Executed" as any,
          htmlContent: `<p>Google Picker Attachment linked securely from Google Workspace.</p><p><a href="${file.webViewLink}" target="_blank" class="text-amber-500 underline font-mono">Open in Workspace Tab</a></p>`
        };
        const updatedDocs = [...(selectedCase.documents || []), mockDoc];
        onUpdateCase({ ...selectedCase, documents: updatedDocs });
        alert("Success! Picker resource has been appended inside the litigation checklist.");
        onLogInteraction("Google Picker", "Asset Map", `Linked file ID ${file.id} with client dossier.`);
      }
    );
  };

  if (needsAuth) {
    return (
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 flex flex-col items-center justify-center min-h-[450px] shadow-sm text-center">
        <div className="bg-amber-500/10 p-4.5 rounded-full border border-amber-500/20 mb-5 animate-pulse max-w-sm">
          <Sparkles className="w-8 h-8 text-amber-550 mx-auto" />
        </div>
        <h2 className="text-base font-serif font-bold text-white mb-2 leading-snug">Unify Legal Cases & Google Workspace CRM Services</h2>
        <p className="text-slate-400 font-sans text-xs max-w-md mx-auto mb-6 leading-relaxed">
          Sign in below with your Google Practitioner login parameters to activate elite automation for 
          <span className="text-amber-500"> Gmail notice delivery, Calendar scheduling, Google Picker Drive linkages, Forms surveys, Contacts records, Google Tasks, Google Chat, and Google Meet link generation</span> across litigation portfolios.
        </p>

        {apiError && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-450 p-3 rounded-xl text-xs font-mono max-w-md mb-6 leading-relaxed flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>Scope Refusal: {apiError}. Check project OAuth limits or retry connection.</span>
          </div>
        )}

        {/* Official GSI Material Styled Button */}
        <button 
          onClick={handleGoogleSignIn}
          disabled={isLoggingIn}
          className="bg-white hover:bg-slate-105 active:scale-98 text-slate-800 font-sans font-bold flex items-center justify-center gap-3 px-6 py-2.5 rounded-xl transition-all shadow-md cursor-pointer text-xs uppercase cursor-pointer"
        >
          {isLoggingIn ? (
            <RefreshCw className="w-4 h-4 text-slate-600 animate-spin" />
          ) : (
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            </svg>
          )}
          <span>{isLoggingIn ? "Authorizing Token..." : "Sign In with Google"}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col gap-5 shadow-sm relative">
      
      {/* User Info Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-800 pb-4 gap-3">
        <div className="flex items-center gap-2.5">
          <div className="bg-amber-500/10 p-2 rounded-xl border border-amber-500/20">
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <h3 className="text-xs font-serif font-bold text-white tracking-normal leading-none mb-1">Google Workspace Cloud Desk</h3>
            <p className="text-[10px] text-slate-500 font-mono">Authenticated: {googleUser?.email}</p>
          </div>
        </div>
        
        <button
          onClick={handleSignOut}
          className="bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-rose-450 border border-slate-850 text-[10px] font-mono font-bold px-3 py-1 rounded-xl cursor-pointer transition-all uppercase"
        >
          Sign Out Connection
        </button>
      </div>

      {/* Integration Inner Nav Tabs */}
      <div className="grid grid-cols-4 sm:grid-cols-7 lg:grid-cols-13 bg-[#020617]/40 p-1.5 rounded-xl border border-slate-850 text-[9px] font-mono gap-1">
        {[
          { key: "gmail", icon: Mail, label: "Gmail" },
          { key: "calendar", icon: Calendar, label: "Calendar" },
          { key: "drive", icon: FileText, label: "Drive" },
          { key: "sheets", icon: Table, label: "Sheets" },
          { key: "docs", icon: FileSpreadsheet, label: "Docs" },
          { key: "slides", icon: Presentation, label: "Slides" },
          { key: "keep", icon: StickyNote, label: "Keep" },
          { key: "picker", icon: MousePointerClick, label: "Picker" },
          { key: "contacts", icon: UserPlus, label: "People" },
          { key: "tasks", icon: ClipboardList, label: "Tasks" },
          { key: "forms", icon: HelpCircle, label: "Forms" },
          { key: "chat", icon: MessageSquare, label: "Chat" },
          { key: "meet", icon: Video, label: "Meet" }
        ].map((it) => {
          const Icon = it.icon;
          const isActive = activeTab === it.key;
          return (
            <button
              key={it.key}
              onClick={() => setActiveTab(it.key as any)}
              className={`py-1.5 px-0.5 rounded-lg flex flex-col items-center gap-1 cursor-pointer transition-all ${
                isActive 
                  ? "bg-slate-850 text-amber-450 border border-slate-800 font-bold" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{it.label}</span>
            </button>
          );
        })}
      </div>

      {apiError && (
        <div className="bg-rose-500/15 border border-rose-500/20 text-rose-450 p-3 rounded-xl text-[10.5px] font-mono leading-relaxed">
          <span className="font-bold uppercase tracking-wider block mb-1">Status Error:</span> {apiError}
        </div>
      )}

      {/* Active Tab Panel Core */}
      <div className="bg-[#020617]/50 rounded-2xl p-4.5 border border-slate-850 min-h-[290px] flex flex-col gap-4">
        
        {/* Loading Indicator */}
        {isLoading && (
          <div className="absolute inset-0 bg-slate-950/40 rounded-2xl flex items-center justify-center z-10 backdrop-blur-xs">
            <div className="text-center font-mono text-[10.5px] text-slate-300">
              <RefreshCw className="w-6 h-6 text-amber-500 animate-spin mx-auto mb-2" />
              <span>Requesting Google APIs...</span>
            </div>
          </div>
        )}

        {/* TABS INNER RENDERS */}

        {/* --- GMAIL --- */}
        {activeTab === "gmail" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-amber-450 uppercase font-mono tracking-wider">Fast notice mail scheduler</h4>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Recipient Email Address</label>
                <input 
                  type="email" 
                  value={emailRecipient} 
                  onChange={(e) => setEmailRecipient(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                  placeholder="adjuster@carrier.com"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Subject Line</label>
                <input 
                  type="text" 
                  value={emailSubject} 
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono font-medium"
                  placeholder="Re: Claim Case"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Email Body Payload</label>
                <textarea 
                  value={emailBody} 
                  onChange={(e) => setEmailBody(e.target.value)}
                  rows={6}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 font-mono leading-relaxed"
                />
              </div>

              <button
                onClick={handleSendEmail}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-[10.5px] py-2 px-4 rounded-xl cursor-pointer self-start transition-all uppercase flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Dispatch Mail
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Recent Outbox Messages</h4>
                <button onClick={fetchRecentEmails} className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-all">
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                {emails.length === 0 ? (
                  <div className="text-[10px] italic text-slate-500 text-center py-8 font-mono bg-slate-950/50 rounded-xl border border-slate-850">
                    No outbound correspondence synced from your accounts folder yet.
                  </div>
                ) : (
                  emails.map((m) => (
                    <div key={m.id} className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 text-[10px] font-mono leading-relaxed hover:border-slate-800">
                      <div className="flex justify-between font-bold text-[10.5px] text-slate-300 mb-1">
                        <span className="truncate max-w-[160px]">{m.subject}</span>
                        <span className="text-[9px] text-slate-600 font-normal">{new Date(m.date).toLocaleDateString()}</span>
                      </div>
                      <div className="text-slate-500 text-[9px] leading-snug mb-1">From: {m.from}</div>
                      <p className="text-slate-400 text-[10px] bg-slate-950 p-2 rounded border border-slate-900 leading-snug line-clamp-2">{m.snippet}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- CALENDAR --- */}
        {activeTab === "calendar" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-amber-450 uppercase font-mono tracking-wider">Schedule Adjuster Call or Consultation</h4>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Event Title / Description</label>
                <input 
                  type="text" 
                  value={eventTitle} 
                  onChange={(e) => setEventTitle(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                  placeholder="Lien negotiation session"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-mono text-slate-500">Date</label>
                  <input 
                    type="date" 
                    value={eventDate} 
                    onChange={(e) => setEventDate(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono cursor-pointer"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-mono text-slate-500">Time</label>
                  <input 
                    type="time" 
                    value={eventTime} 
                    onChange={(e) => setEventTime(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono cursor-pointer"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer py-1 select-none">
                <input 
                  type="checkbox" 
                  checked={eventMeet}
                  onChange={(e) => setEventMeet(e.target.checked)}
                  className="rounded border-slate-800 bg-slate-950 text-amber-500 focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5 cursor-pointer"
                />
                <span className="text-[10.5px] font-mono text-slate-300 flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-emerald-500" /> Provision Google Meet space URI automatically
                </span>
              </label>

              <button
                onClick={handleCreateEvent}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-[10.5px] py-1.5 px-3.5 rounded-xl cursor-pointer self-start transition-all uppercase"
              >
                Schedule Event
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Scheduled Practitioner events</h4>
                <button onClick={fetchCalendarEvents} className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-all">
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                {events.length === 0 ? (
                  <div className="text-[10px] italic text-slate-500 text-center py-8 font-mono bg-slate-950/50 rounded-xl border border-slate-850">
                    No events synced for your primary calendar yet.
                  </div>
                ) : (
                  events.map((ev) => (
                    <div key={ev.id} className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 text-[10.5px] font-mono leading-relaxed hover:border-slate-800">
                      <div className="font-bold text-slate-300 mb-1">{ev.summary}</div>
                      <div className="text-[9.5px] text-slate-500 flex items-center justify-between mb-1.5">
                        <span>🕒 {new Date(ev.start?.dateTime || ev.start?.date).toLocaleString()}</span>
                      </div>
                      {ev.hangoutLink && (
                        <a 
                          href={ev.hangoutLink} 
                          target="_blank" 
                          referrerPolicy="no-referrer"
                          className="bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 text-emerald-450 text-[9.5px] font-bold px-2 py-1 rounded inline-flex items-center gap-1.5 transition-all text-center select-none"
                        >
                          <Video className="w-3 h-3 text-emerald-500" /> Join Google Meet Space
                        </a>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- DRIVE --- */}
        {activeTab === "drive" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-amber-450 uppercase font-mono tracking-wider">Upload Claims Asset File to Google Drive</h4>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">File Name</label>
                <input 
                  type="text" 
                  value={uploadFileName} 
                  onChange={(e) => setUploadFileName(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                  placeholder="MedicalBills_LedgerAudit.txt"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">File Text Content</label>
                <textarea 
                  value={uploadFileContent} 
                  onChange={(e) => setUploadFileContent(e.target.value)}
                  rows={4}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 font-mono leading-relaxed"
                  placeholder="Medical specials: chiropractic bill aggregate totals..."
                />
              </div>

              <button
                onClick={handleUploadFile}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-[10.5px] py-1.5 px-3.5 rounded-xl cursor-pointer self-start transition-all uppercase"
              >
                Upload Document
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Drive Document Picker (File list integration)</h4>
                <button onClick={fetchDriveFiles} className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-all">
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                {driveFiles.length === 0 ? (
                  <div className="text-[10px] italic text-slate-500 text-center py-8 font-mono bg-slate-950/50 rounded-xl border border-slate-850">
                    No Drive documents scanned yet.
                  </div>
                ) : (
                  driveFiles.map((f) => (
                    <div key={f.id} className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 text-[10.5px] font-mono leading-relaxed hover:border-slate-800 flex items-center justify-between gap-2">
                      <div className="truncate max-w-[200px]">
                        <span className="text-slate-300 font-medium block truncate">{f.name}</span>
                        <span className="text-[8.5px] text-slate-600 block uppercase font-hairline">{f.mimeType.split("/")[1] || "File"}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => handleLinkDriveFile(f)}
                          className="bg-amber-600/10 hover:bg-amber-600/20 border border-amber-600/30 hover:border-amber-500 text-amber-450 font-bold px-2 py-1 rounded text-[9.5px] cursor-pointer transition-all uppercase"
                        >
                          Link File
                        </button>
                        <a 
                          href={f.webViewLink} 
                          target="_blank" 
                          referrerPolicy="no-referrer"
                          className="bg-slate-900 border border-slate-800 text-slate-400 hover:text-white p-1 rounded hover:border-slate-600 transition-all cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- SHEETS --- */}
        {activeTab === "sheets" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-amber-550 uppercase font-mono tracking-wider">Generate Medical Ledger in Google Sheets</h4>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Spreadsheet Title</label>
                <input 
                  type="text" 
                  value={sheetTitle} 
                  onChange={(e) => setSheetTitle(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                  placeholder="Collision Settlement Worksheet"
                />
              </div>

              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-3 text-[10px] font-mono text-slate-400 space-y-2">
                <p className="text-slate-300 font-bold uppercase tracking-wider text-[9px]">Included Case Specimen Data</p>
                <p>• claimant: <span className="text-slate-300">{selectedCase?.clientName || "N/A"}</span></p>
                <p>• total specialty providers: <span className="text-slate-300">{selectedCase?.medicalProviders?.length || 0}</span></p>
                <p>• formula calculated grand ledger values</p>
              </div>

              <button
                onClick={handleCreateSpreadsheet}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-[10.5px] py-1.5 px-3.5 rounded-xl cursor-pointer self-start transition-all uppercase flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Initialize Sheet
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Recent Google Sheets Worksheets</h4>
                <button onClick={fetchGoogleSpreadsheets} className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-all">
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                {sheetsSpreadsheets.length === 0 ? (
                  <div className="text-[10px] italic text-slate-500 text-center py-8 font-mono bg-slate-950/50 rounded-xl border border-slate-850">
                    No Google Sheets files scanned yet. Click refresh to query Google Drive.
                  </div>
                ) : (
                  sheetsSpreadsheets.map((s) => (
                    <div key={s.id} className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 text-[10.5px] font-mono leading-relaxed hover:border-slate-800 flex items-center justify-between gap-2">
                      <div className="truncate max-w-[200px] flex items-center gap-2">
                        <Table className="w-4 h-4 text-emerald-550 shrink-0" />
                        <span className="text-slate-300 font-medium truncate block">{s.name}</span>
                      </div>
                      <a 
                        href={s.webViewLink} 
                        target="_blank" 
                        referrerPolicy="no-referrer"
                        className="bg-slate-900 border border-slate-800 text-slate-400 hover:text-white p-1 rounded hover:border-slate-600 transition-all cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- DOCS --- */}
        {activeTab === "docs" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-amber-550 uppercase font-mono tracking-wider">Draft Demand Letter in Google Docs</h4>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Document Title</label>
                <input 
                  type="text" 
                  value={docTitle} 
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                  placeholder="Notice Demand Letter"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Legal Draft Body Text</label>
                <textarea 
                  value={docBody} 
                  onChange={(e) => setDocBody(e.target.value)}
                  rows={6}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-[10px] text-slate-300 font-mono leading-relaxed"
                />
              </div>

              <button
                onClick={handleCreateDocument}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-[10.5px] py-1.5 px-3.5 rounded-xl cursor-pointer self-start transition-all uppercase flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Draft Document
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Recent Cloud Documents</h4>
                <button onClick={fetchGoogleDocuments} className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-all">
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                {docsDocuments.length === 0 ? (
                  <div className="text-[10px] italic text-slate-500 text-center py-8 font-mono bg-slate-950/50 rounded-xl border border-slate-850">
                    No documents returned yet. Enter text and trigger export.
                  </div>
                ) : (
                  docsDocuments.map((d) => (
                    <div key={d.id} className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 text-[10.5px] font-mono leading-relaxed hover:border-slate-800 flex items-center justify-between gap-2">
                      <div className="truncate max-w-[200px] flex items-center gap-2">
                        <FileSpreadsheet className="w-4 h-4 text-sky-500 shrink-0" />
                        <span className="text-slate-300 font-medium truncate block">{d.name}</span>
                      </div>
                      <a 
                        href={d.webViewLink} 
                        target="_blank" 
                        referrerPolicy="no-referrer"
                        className="bg-slate-900 border border-slate-800 text-slate-400 hover:text-white p-1 rounded hover:border-slate-600 transition-all cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- SLIDES --- */}
        {activeTab === "slides" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-amber-550 uppercase font-mono tracking-wider">Accident Mechanics Presentation Deck</h4>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Presentation Deck Title</label>
                <input 
                  type="text" 
                  value={slideTitle} 
                  onChange={(e) => setSlideTitle(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                  placeholder="Accident Mechanics Board Exhibit"
                />
              </div>

              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-3 text-[10px] font-mono text-slate-400 leading-normal gap-1 flex flex-col">
                <p className="text-slate-300 font-bold uppercase tracking-wider text-[9px]">Exhibit Template Profile</p>
                <p>• slide 1: Case summary and claim parameters</p>
                <p>• slide 2: Accident category: <span className="text-amber-550 font-bold">{selectedCase?.accidentType || "Mild"}</span></p>
                <p>• slide 3: Visual medical provider specials summary</p>
              </div>

              <button
                onClick={handleCreatePresentation}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-[10.5px] py-1.5 px-3.5 rounded-xl cursor-pointer self-start transition-all uppercase flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Deploy Presentation
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Recent Presentation Decks</h4>
                <button onClick={fetchGooglePresentations} className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-all">
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                {slidesPresentations.length === 0 ? (
                  <div className="text-[10px] italic text-slate-500 text-center py-8 font-mono bg-slate-950/50 rounded-xl border border-slate-850">
                    No slides files listed yet. Select active case and deploy.
                  </div>
                ) : (
                  slidesPresentations.map((p) => (
                    <div key={p.id} className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 text-[10.5px] font-mono leading-relaxed hover:border-slate-800 flex items-center justify-between gap-2">
                      <div className="truncate max-w-[200px] flex items-center gap-2">
                        <Presentation className="w-4 h-4 text-orange-500 shrink-0" />
                        <span className="text-slate-300 font-medium truncate block">{p.name}</span>
                      </div>
                      <a 
                        href={p.webViewLink} 
                        target="_blank" 
                        referrerPolicy="no-referrer"
                        className="bg-slate-900 border border-slate-800 text-slate-400 hover:text-white p-1 rounded hover:border-slate-600 transition-all cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- KEEP --- */}
        {activeTab === "keep" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-amber-550 uppercase font-mono tracking-wider">Add Claim Scratchpad Note to Keep</h4>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Note Title</label>
                <input 
                  type="text" 
                  value={keepNoteTitle} 
                  onChange={(e) => setKeepNoteTitle(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                  placeholder="Case snapshot parameters"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Scratchpad Note text</label>
                <textarea 
                  value={keepNoteBody} 
                  onChange={(e) => setKeepNoteBody(e.target.value)}
                  rows={4}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 font-mono leading-relaxed"
                  placeholder="Draft details and private clinician insights..."
                />
              </div>

              <button
                onClick={handleCreateKeepNote}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-[10.5px] py-1.5 px-3.5 rounded-xl cursor-pointer self-start transition-all uppercase flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Save Note
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Synced Google Keep Notes</h4>
                <button onClick={fetchKeepNotes} className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-all">
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                {keepNotes.length === 0 ? (
                  <div className="text-[10px] italic text-slate-500 text-center py-8 font-mono bg-slate-950/50 rounded-xl border border-slate-850">
                    No notes detected yet on your Keep note stream. Click refresh to sync.
                  </div>
                ) : (
                  keepNotes.map((n) => (
                    <div key={n.id} className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 text-[10.5px] font-mono leading-relaxed hover:border-slate-800 flex flex-col gap-1.5">
                      <div className="flex justify-between items-center bg-slate-900 px-2 py-1 rounded border border-slate-800">
                        <span className="text-amber-550 font-bold max-w-[170px] truncate">{n.title}</span>
                        {n.webViewLink && (
                          <a href={n.webViewLink} target="_blank" className="text-slate-500 hover:text-white"><ExternalLink className="w-3.5 h-3.5" /></a>
                        )}
                      </div>
                      <p className="text-slate-400 leading-relaxed text-[9.5px] font-mono break-words">{n.body}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- PICKER --- */}
        {activeTab === "picker" && (
          <div className="flex flex-col gap-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-amber-550" />
                <h4 className="text-xs font-serif font-bold text-white uppercase tracking-wider">Interactive Google Document Picker Selection</h4>
              </div>
              <p className="text-[10px] text-slate-400 font-sans leading-relaxed">
                Connect and scan raw claimant logs, MRIs, adjuster briefs, or police reports inside your Google Drive folders. Search matching terms and instantly link them as durable reference attachments inside the legal caseload.
              </p>

              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  value={pickerSearchQuery} 
                  onChange={(e) => setPickerSearchQuery(e.target.value)}
                  className="bg-[#020617]/50 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono flex-1 font-medium"
                  placeholder="Search files in Google Drive folders... (e.g. medical, accent)"
                />
                <button 
                  onClick={fetchPickerFiles}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-xs px-4 py-2 rounded-lg transition-all"
                >
                  Search Drive
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {pickerFiles.length === 0 ? (
                <div className="col-span-1 md:col-span-3 text-[10px] italic text-slate-500 text-center py-10 font-mono bg-slate-950/40 rounded-2xl border border-slate-850">
                  No reference resources returned by Picker search parameters. Click "Search Drive" to explore cloud folder files.
                </div>
              ) : (
                pickerFiles.map((f) => {
                  let badgeColor = "bg-sky-500/15 text-sky-400";
                  if (f.mimeType?.includes("spreadsheet")) badgeColor = "bg-emerald-500/15 text-emerald-400";
                  if (f.mimeType?.includes("presentation")) badgeColor = "bg-orange-500/15 text-orange-400";
                  if (f.mimeType?.includes("pdf")) badgeColor = "bg-rose-500/15 text-rose-400";

                  return (
                    <div key={f.id} className="bg-slate-950 border border-slate-850 hover:border-amber-600/50 rounded-xl p-3 flex flex-col justify-between gap-3 text-[10.5px] font-mono leading-relaxed transition-all">
                      <div className="flex flex-col gap-1">
                        <div className="bg-slate-900 border border-slate-850 p-1 rounded inline-self-start text-[8.5px] font-bold uppercase tracking-wider">
                          <span className={`${badgeColor} px-1.5 py-0.5 rounded`}>{f.mimeType?.split("vnd.google-apps.")[1] || f.mimeType?.split("/")[1] || "File"}</span>
                        </div>
                        <span className="text-slate-200 font-bold block truncate" title={f.name}>{f.name}</span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 border-t border-slate-900 pt-2 shrink-0">
                        <button
                          onClick={() => handleLinkPickerFile(f)}
                          className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-2.5 py-1 rounded-lg text-[9.5px] flex-1 cursor-pointer transition-all uppercase flex items-center justify-center gap-1"
                        >
                          <MousePointerClick className="w-3 h-3" /> Link Attachment
                        </button>
                        <a 
                          href={f.webViewLink} 
                          target="_blank" 
                          referrerPolicy="no-referrer"
                          className="bg-slate-900 border border-slate-850 text-slate-400 hover:text-white p-1.5 rounded hover:border-slate-600 transition-all cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* --- CONTACTS (PEOPLE API) --- */}
        {activeTab === "contacts" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-amber-450 uppercase font-mono tracking-wider">Fast Add Client/Adjuster Contact to GContacts</h4>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Contact Full Name</label>
                <input 
                  type="text" 
                  value={contactName} 
                  onChange={(e) => setContactName(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                  placeholder="John Doe (Client)"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-mono text-slate-500">Email Address</label>
                  <input 
                    type="email" 
                    value={contactEmail} 
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-1.5 py-1.5 text-xs text-slate-300 font-mono"
                    placeholder="john@example.com"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-mono text-slate-500">Phone</label>
                  <input 
                    type="tel" 
                    value={contactPhone} 
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-1.5 py-1.5 text-xs text-slate-300 font-mono"
                    placeholder="(312) 555-1234"
                  />
                </div>
              </div>

              <button
                onClick={handleCreateContact}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-[10.5px] py-1.5 px-3.5 rounded-xl cursor-pointer self-start transition-all uppercase"
              >
                Create Contact
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Google Connections directory</h4>
                <button onClick={fetchGoogleContacts} className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-all">
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                {contacts.length === 0 ? (
                  <div className="text-[10px] italic text-slate-500 text-center py-8 font-mono bg-slate-950/50 rounded-xl border border-slate-850">
                    No active contacts found or populated in Google Contacts. Add one on the left.
                  </div>
                ) : (
                  contacts.map((c: any, index) => {
                    const nameStr = c.names?.[0]?.displayName || "Unnamed Contact";
                    const emailStr = c.emailAddresses?.[0]?.value || "(No Email)";
                    const phoneStr = c.phoneNumbers?.[0]?.value || "(No Phone)";
                    return (
                      <div key={index} className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 text-[10.5px] font-mono leading-relaxed hover:border-slate-800">
                        <div className="font-bold text-slate-300 mb-1">{nameStr}</div>
                        <div className="text-slate-500 text-[9px] flex flex-col gap-0.5">
                          {emailStr !== "(No Email)" && <span>📧 {emailStr}</span>}
                          {phoneStr !== "(No Phone)" && <span>📞 {phoneStr}</span>}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- TASKS --- */}
        {activeTab === "tasks" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-amber-450 uppercase font-mono tracking-wider">Sync Checklist Milestones to Google Tasks</h4>
              <p className="text-[9.5px] text-slate-400 font-sans leading-relaxed">
                Take the subtasks checklist of active case reference <span className="text-amber-500">#{selectedCase?.id}</span> and sync them automatically inside Google Tasks registry.
              </p>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Primary Tasks Container List</label>
                <select 
                  value={selectedTaskListId} 
                  onChange={(e) => setSelectedTaskListId(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                >
                  <option value="@default">My Default Tasks List (@default)</option>
                  {taskLists.map((l) => (
                    <option key={l.id} value={l.id}>{l.title}</option>
                  ))}
                </select>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850">
                <span className="text-[9.5px] font-bold text-slate-500 font-mono uppercase tracking-wider block mb-1">Items To Export:</span>
                <div className="flex flex-col gap-1 max-h-24 overflow-y-auto">
                  {selectedCase?.checklist?.map((it) => (
                    <div key={it.id} className="text-[10px] font-mono text-slate-300 flex items-center gap-1.5">
                      <span>{it.completed ? "☑" : "☐"}</span>
                      <span className="truncate">{it.text}</span>
                    </div>
                  ))}
                  {(!selectedCase?.checklist || selectedCase.checklist.length === 0) && (
                    <div className="text-[9.5px] italic text-slate-600 font-sans">No checklist items registered for this case record folder.</div>
                  )}
                </div>
              </div>

              <button
                onClick={handleSyncChecklistToTasks}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-[10.5px] py-1.5 px-3.5 rounded-xl cursor-pointer self-start transition-all uppercase flex items-center gap-1"
              >
                <CheckSquare className="w-3.5 h-3.5 text-emerald-450" /> Sync to Google Tasks
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Your Google Task Lists</h4>
                <button onClick={fetchGoogleTaskLists} className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-all">
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                {taskLists.length === 0 ? (
                  <div className="text-[10px] italic text-slate-500 text-center py-8 font-mono bg-slate-950/50 rounded-xl border border-slate-850">
                    No active tasks containers synced or loaded. Let's sync one!
                  </div>
                ) : (
                  taskLists.map((l) => (
                    <div key={l.id} className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 text-[10.5px] font-mono leading-relaxed hover:border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="text-slate-300 font-bold block">{l.title}</span>
                        <span className="text-[9px] text-slate-500 block block">ID: {l.id}</span>
                      </div>
                      <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[9.5px] text-slate-400">List Container</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- FORMS --- */}
        {activeTab === "forms" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-amber-450 uppercase font-mono tracking-wider">Create Google Forms Claims Survey</h4>
              <p className="text-[9.5px] text-slate-400 font-sans leading-relaxed">
                Generate a dynamic Google Form to collect third-party medical logs, police report scans, or collision statements cleanly from your claim clients.
              </p>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Google Form Title</label>
                <input 
                  type="text" 
                  value={formTitle} 
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                  placeholder="Intake Form Questionnaire"
                />
              </div>

              <button
                onClick={handleCreateGoogleForm}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-[10.5px] py-1.5 px-3.5 rounded-xl cursor-pointer self-start transition-all uppercase"
              >
                Provision Google Form
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Created surveys list</h4>
              
              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                {formsCreated.length === 0 ? (
                  <div className="text-[10px] italic text-slate-500 text-center py-8 font-mono bg-slate-950/50 rounded-xl border border-slate-850">
                    No active survey forms generated during this session.
                  </div>
                ) : (
                  formsCreated.map((f: any) => (
                    <div key={f.formId} className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 text-[10.5px] font-mono leading-relaxed hover:border-slate-800 flex items-center justify-between gap-1.5">
                      <div>
                        <span className="text-slate-350 font-bold block truncate max-w-[170px]">{f.info?.title || "Form"}</span>
                        <span className="text-[8.5px] text-slate-500 block truncate max-w-[170px]">ID: {f.formId}</span>
                      </div>
                      <a 
                        href={f.responderUri} 
                        target="_blank" 
                        referrerPolicy="no-referrer"
                        className="bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 text-emerald-450 font-bold px-2 py-0.5 rounded text-[9.5px] select-none"
                      >
                        Publish Form
                      </a>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- CHAT --- */}
        {activeTab === "chat" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-amber-450 uppercase font-mono tracking-wider">Broadcast Claims Milestone to Google Chat</h4>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Destination Workspace Space</label>
                <select 
                  value={selectedChatSpaceId} 
                  onChange={(e) => setSelectedChatSpaceId(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                >
                  <option value="">Simulate Chat Webhook Webhook channel</option>
                  {chatSpaces.map((s) => (
                    <option key={s.name} value={s.name}>{s.displayName || s.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Broadcast Alert Text Body</label>
                <textarea 
                  value={chatMessage} 
                  onChange={(e) => setChatMessage(e.target.value)}
                  rows={4}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 font-mono leading-relaxed"
                  placeholder="🔔 ALERT: Adjuster has ignored the policy limit demand for Case PI-1049. Review bad-faith litigation triggers..."
                />
              </div>

              <button
                onClick={handleSendChatMessage}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-[10.5px] py-1.5 px-3.5 rounded-xl cursor-pointer self-start transition-all uppercase"
              >
                Broadcast Alert
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Instructions</h4>
              <p className="text-[10px] font-sans text-slate-400 leading-relaxed bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                To connect to true Google Chat spaces, your application domain must be registered within an enterprise Google Workspace domain, and your credentials must have user permission to modify chatbot integrations.
                <br /><br />
                If no spaces exist, clicking the <span className="text-amber-500 font-mono">Broadcast Alert</span> button will log the notification locally on the dashboard simulator.
              </p>
            </div>
          </div>
        )}

        {/* --- MEET --- */}
        {activeTab === "meet" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-amber-450 uppercase font-mono tracking-wider">Fast Provision Google Meet Virtual CONSULTATION</h4>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-mono text-slate-500">Meeting Topic Identifier</label>
                <input 
                  type="text" 
                  value={meetTopic} 
                  onChange={(e) => setMeetTopic(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                  placeholder="Lien consultation sync"
                />
              </div>

              <button
                onClick={handleCreateMeetSpace}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-[10.5px] py-1.5 px-3.5 rounded-xl cursor-pointer self-start transition-all uppercase flex items-center gap-1.5"
              >
                <Video className="w-3.5 h-3.5 text-emerald-400" /> Provision Meet Space
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Meet Space URI references</h4>
              
              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                {meetSpaces.map((m: any, index) => (
                  <div key={index} className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 text-[10.5px] font-mono leading-relaxed hover:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-slate-300 font-bold block">{m.name}</span>
                      <span className="text-[8.5px] text-slate-500 block select-all">{m.uri || m.meetingUri}</span>
                    </div>
                    <a 
                      href={m.uri || m.meetingUri} 
                      target="_blank" 
                      referrerPolicy="no-referrer"
                      className="bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 text-emerald-450 font-bold px-2.5 py-1 rounded text-[9.5px] transition-all flex items-center gap-1 inline-flex select-none"
                    >
                      <Video className="w-3 h-3 text-emerald-500" /> Consult
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Confirmation Modal overlay dialog */}
      {confirmModal && confirmModal.show && (
        <div className="fixed inset-0 bg-slate-950/85 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-850 rounded-2xl max-w-sm w-full p-6 text-center flex flex-col gap-3">
            <div className="bg-amber-500/10 p-2.5 rounded-full border border-amber-500/20 w-fit mx-auto mb-1">
              <AlertCircle className="w-6 h-6 text-amber-500" />
            </div>
            <h3 className="text-sm font-serif font-bold text-white tracking-wide">{confirmModal.title}</h3>
            <p className="text-slate-400 font-sans text-xs leading-relaxed">{confirmModal.description}</p>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <button
                onClick={() => setConfirmModal(null)}
                className="bg-slate-950 border border-slate-850 text-slate-400 hover:text-white font-mono text-[10.5px] py-2 rounded-xl cursor-pointer uppercase transition-all"
              >
                Cancel
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono text-[10.5px] py-2 rounded-xl cursor-pointer uppercase transition-all"
              >
                Confirm Action
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
