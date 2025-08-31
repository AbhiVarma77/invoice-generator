"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import {
  Download,
  FileText,
  Mail,
  Plus,
  Save,
  Settings,
  Trash2,
  Search,
  History,
  Eye,
  Palette,
  Bell,
  Database,
  Shield,
  Sun,
  Moon,
  Check,
  Upload,
  RefreshCw,
  RotateCcw,
  ArrowLeft,
  Menu,
  X,
  Package,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface InvoiceItem {
  id: string
  description: string
  quantity: number
  rate: number
  amount: number
}

interface InvoiceData {
  id?: string
  invoiceNumber: string
  date: string
  dueDate: string
  billTo: {
    name: string
    email: string
    address: string
  }
  billFrom: {
    name: string
    email: string
    address: string
  }
  items: InvoiceItem[]
  notes: string
  subtotal: number
  tax: number
  total: number
  createdAt?: string
  status?: "draft" | "sent" | "paid"
}

interface AppSettings {
  businessInfo: {
    name: string
    email: string
    address: string
    phone: string
    website: string
  }
  invoiceSettings: {
    taxRate: number
    currency: string
    invoicePrefix: string
    defaultPaymentTerms: string
    defaultNotes: string
  }
  emailSettings: {
    signature: string
    defaultSubject: string
    defaultMessage: string
  }
}

export default function InvoiceGenerator() {
  const [savedInvoices, setSavedInvoices] = useState<InvoiceData[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  const [settings, setSettings] = useState<AppSettings>({
    businessInfo: {
      name: "",
      email: "",
      address: "",
      phone: "",
      website: "",
    },
    invoiceSettings: {
      taxRate: 10,
      currency: "₹",
      invoicePrefix: "INV",
      defaultPaymentTerms: "Net 30",
      defaultNotes: "Thank you for your business!",
    },
    emailSettings: {
      signature: "",
      defaultSubject: "Invoice {invoiceNumber} from {businessName}",
      defaultMessage:
        "Dear {clientName},\n\nPlease find attached your invoice {invoiceNumber}.\n\nTotal Amount: {currency}{total}\nDue Date: {dueDate}\n\nThank you for your business!\n\nBest regards,\n{businessName}",
    },
  })

  // Load saved invoices from localStorage on component mount
  useEffect(() => {
    const saved = localStorage.getItem("invoiceHistory")
    if (saved) {
      setSavedInvoices(JSON.parse(saved))
    }

    const savedSettings = localStorage.getItem("appSettings")
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }
  }, [])

  // Save invoices to localStorage whenever savedInvoices changes
  useEffect(() => {
    localStorage.setItem("invoiceHistory", JSON.stringify(savedInvoices))
  }, [savedInvoices])

  useEffect(() => {
    localStorage.setItem("appSettings", JSON.stringify(settings))
  }, [settings])

  const [activeTab, setActiveTab] = useState<"create" | "preview" | "history" | "settings">("create")
  const [showSidebar, setShowSidebar] = useState(false)
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const [invoiceData, setInvoiceData] = useState<InvoiceData>({
    invoiceNumber: `${settings.invoiceSettings.invoicePrefix}-${Date.now()}`,
    date: new Date().toISOString().split("T")[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    billTo: { name: "", email: "", address: "" },
    billFrom: {
      name: settings.businessInfo.name,
      email: settings.businessInfo.email,
      address: settings.businessInfo.address,
    },
    items: [{ id: "1", description: "", quantity: 1, rate: 0, amount: 0 }],
    notes: settings.invoiceSettings.defaultNotes,
    subtotal: 0,
    tax: 0,
    total: 0,
  })

  useEffect(() => {
    setInvoiceData((prev) => ({
      ...prev,
      billFrom: {
        name: settings.businessInfo.name,
        email: settings.businessInfo.email,
        address: settings.businessInfo.address,
      },
      notes: settings.invoiceSettings.defaultNotes,
    }))
  }, [settings])

  const saveInvoice = () => {
    const invoiceToSave = {
      ...invoiceData,
      id: invoiceData.id || `inv_${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: "draft" as const,
    }

    const existingIndex = savedInvoices.findIndex((inv) => inv.id === invoiceToSave.id)
    if (existingIndex >= 0) {
      // Update existing invoice
      const updated = [...savedInvoices]
      updated[existingIndex] = invoiceToSave
      setSavedInvoices(updated)
    } else {
      // Add new invoice
      setSavedInvoices((prev) => [invoiceToSave, ...prev])
    }

    alert("Invoice saved to history!")
  }

  const loadInvoice = (invoice: InvoiceData) => {
    setInvoiceData(invoice)
    setCurrentView("form")
  }

  const deleteInvoice = (id: string) => {
    setSavedInvoices((prev) => prev.filter((inv) => inv.id !== id))
  }

  const createNewInvoice = () => {
    setInvoiceData({
      invoiceNumber: `${settings.invoiceSettings.invoicePrefix}-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      billTo: { name: "", email: "", address: "" },
      billFrom: {
        name: settings.businessInfo.name,
        email: settings.businessInfo.email,
        address: settings.businessInfo.address,
      },
      items: [{ id: "1", description: "", quantity: 1, rate: 0, amount: 0 }],
      notes: settings.invoiceSettings.defaultNotes,
      subtotal: 0,
      tax: 0,
      total: 0,
    })
    setCurrentView("form")
  }

  const filteredInvoices = savedInvoices.filter(
    (invoice) =>
      invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.billTo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.billFrom.name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      description: "",
      quantity: 1,
      rate: 0,
      amount: 0,
    }
    setInvoiceData((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }))
  }

  const removeItem = (id: string) => {
    setInvoiceData((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }))
  }

  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setInvoiceData((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value }
          if (field === "quantity" || field === "rate") {
            updatedItem.amount = updatedItem.quantity * updatedItem.rate
          }
          return updatedItem
        }
        return item
      }),
    }))
  }

  const calculateTotals = () => {
    const subtotal = invoiceData.items.reduce((sum, item) => sum + item.amount, 0)
    const tax = subtotal * (settings.invoiceSettings.taxRate / 100) // Use settings tax rate
    const total = subtotal + tax

    setInvoiceData((prev) => ({
      ...prev,
      subtotal,
      tax,
      total,
    }))
  }

  const downloadInvoice = async () => {
    try {
      // Create a new window for printing
      const printWindow = window.open("", "_blank", "width=800,height=600")

      if (!printWindow) {
        alert("Please allow popups to download the invoice")
        return
      }

      // Generate clean HTML for printing
      const invoiceHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Invoice ${invoiceData.invoiceNumber}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: Arial, sans-serif; 
              color: #000; 
              background: #fff;
              padding: 40px;
              line-height: 1.5;
            }
            .invoice-header { text-align: center; margin-bottom: 40px; }
            .invoice-title { font-size: 32px; font-weight: bold; margin-bottom: 8px; }
            .invoice-number { 
              background: #f3f4f6; 
              padding: 4px 12px; 
              border-radius: 4px; 
              display: inline-block; 
            }
            .section { margin-bottom: 24px; }
            .section-title { font-weight: bold; font-size: 14px; margin-bottom: 12px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
            .item { 
              margin-bottom: 16px; 
              padding: 12px; 
              border: 1px solid #e5e7eb; 
              border-radius: 8px; 
            }
            .item-desc { font-weight: 500; margin-bottom: 8px; }
            .item-details { display: flex; justify-content: space-between; }
            .totals { margin-top: 24px; }
            .total-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
            .total-final { 
              font-size: 18px; 
              font-weight: bold; 
              border-top: 1px solid #e5e7eb; 
              padding-top: 12px; 
              margin-top: 12px; 
            }
            hr { border: none; border-top: 1px solid #e5e7eb; margin: 24px 0; }
            @media print {
              body { padding: 20px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="invoice-header">
            <h1 class="invoice-title">INVOICE</h1>
            <div class="invoice-number">${invoiceData.invoiceNumber}</div>
          </div>

          <div class="grid" style="margin-bottom: 40px;">
            <div class="section">
              <h3 class="section-title">FROM</h3>
              <div>
                <p style="font-weight: 500; margin-bottom: 4px;">
                  ${invoiceData.billFrom.name || "Enter your name in the form"}
                </p>
                <p style="margin-bottom: 4px;">
                  ${invoiceData.billFrom.email || "Enter your email"}
                </p>
                <p style="white-space: pre-line;">
                  ${invoiceData.billFrom.address || "Enter your address"}
                </p>
              </div>
            </div>

            <div class="section">
              <h3 class="section-title">TO</h3>
              <div>
                <p style="font-weight: 500; margin-bottom: 4px;">
                  ${invoiceData.billTo.name || "Enter client name in the form"}
                </p>
                <p style="margin-bottom: 4px;">
                  ${invoiceData.billTo.email || "Enter client email"}
                </p>
                <p style="white-space: pre-line;">
                  ${invoiceData.billTo.address || "Enter client address"}
                </p>
              </div>
            </div>
          </div>

          <div class="grid" style="margin-bottom: 40px;">
            <div>
              <span>Date:</span>
              <p style="font-weight: 500; margin-top: 4px;">${invoiceData.date}</p>
            </div>
            <div>
              <span>Due Date:</span>
              <p style="font-weight: 500; margin-top: 4px;">${invoiceData.dueDate}</p>
            </div>
          </div>

          <hr>

          <div class="section">
            ${invoiceData.items
              .map(
                (item) => `
              <div class="item">
                <div class="item-desc">
                  ${item.description || "Item description"}
                </div>
                <div class="item-details">
                  <span>${item.quantity} × ₹${item.rate.toFixed(2)}</span>
                  <span style="font-weight: 500;">₹${item.amount.toFixed(2)}</span>
                </div>
              </div>
            `,
              )
              .join("")}
          </div>

          <div class="totals">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>₹${invoiceData.subtotal.toFixed(2)}</span>
            </div>
            <div class="total-row">
              <span>Tax (${settings.invoiceSettings.taxRate}%):</span>
              <span>₹${invoiceData.tax.toFixed(2)}</span>
            </div>
            <div class="total-row total-final">
              <span>Total:</span>
              <span>₹${invoiceData.total.toFixed(2)}</span>
            </div>
          </div>

          ${
            invoiceData.notes
              ? `
            <hr>
            <div class="section">
              <h3 class="section-title">Notes</h3>
              <p style="white-space: pre-line;">${invoiceData.notes}</p>
            </div>
          `
              : ""
          }

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
                setTimeout(function() {
                  window.close();
                }, 100);
              }, 500);
            }
          </script>
        </body>
        </html>
      `

      printWindow.document.write(invoiceHTML)
      printWindow.document.close()
    } catch (error) {
      console.error("Error generating PDF:", error)
      alert("Error generating PDF. Please try again.")
    }
  }

  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false)
  const [emailData, setEmailData] = useState({
    to: "",
    subject: "",
    message: "",
  })
  const [isEmailSending, setIsEmailSending] = useState(false)

  const sendEmail = async () => {
    setIsEmailSending(true)
    try {
      const response = await fetch("/api/send-invoice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emailData,
          invoiceData,
        }),
      })

      if (response.ok) {
        const invoiceToSave = {
          ...invoiceData,
          id: invoiceData.id || `inv_${Date.now()}`,
          createdAt: new Date().toISOString(),
          status: "sent" as const,
        }

        const existingIndex = savedInvoices.findIndex((inv) => inv.id === invoiceToSave.id)
        if (existingIndex >= 0) {
          const updated = [...savedInvoices]
          updated[existingIndex] = invoiceToSave
          setSavedInvoices(updated)
        } else {
          setSavedInvoices((prev) => [invoiceToSave, ...prev])
        }

        alert("Invoice sent successfully!")
        setIsEmailModalOpen(false)
        setEmailData({ to: "", subject: "", message: "" })
      } else {
        alert("Failed to send invoice. Please try again.")
      }
    } catch (error) {
      console.error("Error sending email:", error)
      alert("Failed to send invoice. Please try again.")
    } finally {
      setIsEmailSending(false)
    }
  }

  const openEmailModal = () => {
    const subject = settings.emailSettings.defaultSubject
      .replace("{invoiceNumber}", invoiceData.invoiceNumber)
      .replace("{businessName}", settings.businessInfo.name || "Your Company")

    const message = settings.emailSettings.defaultMessage
      .replace("{clientName}", invoiceData.billTo.name || "Client")
      .replace("{invoiceNumber}", invoiceData.invoiceNumber)
      .replace("{currency}", settings.invoiceSettings.currency)
      .replace("{total}", invoiceData.total.toFixed(2))
      .replace("{dueDate}", invoiceData.dueDate)
      .replace("{businessName}", settings.businessInfo.name || "Your Name")

    setEmailData({
      to: invoiceData.billTo.email || "",
      subject: subject,
      message: message,
    })
    setIsEmailModalOpen(true)
  }

  const [showPreview, setShowPreview] = useState(false)

  const [currentView, setCurrentView] = useState<"form" | "preview" | "history" | "settings">("form")

  const toggleTheme = (newTheme: "light" | "dark") => {
    setTheme(newTheme)
    localStorage.setItem("invoice-app-theme", newTheme)
    // Apply theme to document
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }

  useEffect(() => {
    const savedTheme = localStorage.getItem("invoice-app-theme") as "light" | "dark" | null
    if (savedTheme) {
      setTheme(savedTheme)
      if (savedTheme === "dark") {
        document.documentElement.classList.add("dark")
      }
    }
  }, [])

  return (
    <div className="min-h-screen bg-background flex">
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r transform transition-transform duration-300 ease-in-out ${showSidebar ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 lg:static lg:inset-0`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-3 px-6 py-4 border-b">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <FileText className="h-4 w-4 text-primary-foreground" />
            </div>
            <h1 className="text-lg font-semibold text-black">Invoice App</h1>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            <button
              onClick={() => {
                setCurrentView("form")
                setShowSidebar(false)
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                currentView === "form"
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <FileText className="h-5 w-5" />
              <span className="font-medium">Create Invoice</span>
            </button>

            <button
              onClick={() => {
                setCurrentView("preview")
                setShowSidebar(false)
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                currentView === "preview"
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <Eye className="h-5 w-5" />
              <span className="font-medium">Preview</span>
            </button>

            <button
              onClick={() => {
                setCurrentView("history")
                setShowSidebar(false)
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                currentView === "history"
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <History className="h-5 w-5" />
              <span className="font-medium">Invoice History</span>
            </button>

            <button
              onClick={() => {
                setCurrentView("settings")
                setShowSidebar(false)
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                currentView === "settings"
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <Settings className="h-5 w-5" />
              <span className="font-medium">Settings</span>
            </button>

            <div className="border-t pt-4 mt-6">
              <button
                onClick={createNewInvoice}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors shadow-sm"
              >
                <Plus className="h-5 w-5" />
                <span className="font-medium">New Invoice</span>
              </button>
            </div>
          </nav>
        </div>
      </div>

      <div className="flex-1 lg:ml-0">
        <div className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <Button variant="ghost" size="sm" onClick={() => setShowSidebar(true)} className="p-2">
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold text-black">Invoice App</h1>
            <div className="w-10" />
          </div>
        </div>

        <div className="px-4 py-6">
          {currentView === "settings" && (
            <div className="space-y-6 max-w-lg mx-auto">
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg text-foreground">
                    <Settings className="h-5 w-5" />
                    Business Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="businessName" className="text-sm font-medium text-foreground">
                      Business Name
                    </Label>
                    <Input
                      id="businessName"
                      placeholder="Your business name"
                      value={settings.businessInfo.name}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          businessInfo: { ...prev.businessInfo, name: e.target.value },
                        }))
                      }
                      className="mt-1 h-12 text-base font-medium"
                    />
                  </div>
                  <div>
                    <Label htmlFor="businessEmail" className="text-sm font-medium text-foreground">
                      Email
                    </Label>
                    <Input
                      id="businessEmail"
                      type="email"
                      placeholder="business@example.com"
                      value={settings.businessInfo.email}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          businessInfo: { ...prev.businessInfo, email: e.target.value },
                        }))
                      }
                      className="mt-1 h-12 text-base font-medium text-black"
                    />
                  </div>
                  <div>
                    <Label htmlFor="businessPhone" className="text-sm font-medium text-black dark:text-white">
                      Phone
                    </Label>
                    <Input
                      id="businessPhone"
                      placeholder="+91 98765 43210"
                      value={settings.businessInfo.phone}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          businessInfo: { ...prev.businessInfo, phone: e.target.value },
                        }))
                      }
                      className="mt-1 h-12 text-base font-medium text-black"
                    />
                  </div>
                  <div>
                    <Label htmlFor="businessWebsite" className="text-sm font-medium text-black dark:text-white">
                      Website
                    </Label>
                    <Input
                      id="businessWebsite"
                      placeholder="www.yourbusiness.com"
                      value={settings.businessInfo.website}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          businessInfo: { ...prev.businessInfo, website: e.target.value },
                        }))
                      }
                      className="mt-1 h-12 text-base font-medium text-black"
                    />
                  </div>
                  <div>
                    <Label htmlFor="businessAddress" className="text-sm font-medium text-black dark:text-white">
                      Address
                    </Label>
                    <Textarea
                      id="businessAddress"
                      placeholder="Your business address"
                      value={settings.businessInfo.address}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          businessInfo: { ...prev.businessInfo, address: e.target.value },
                        }))
                      }
                      className="mt-1 min-h-[100px] text-base text-black"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg text-black dark:text-white">Invoice Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="invoicePrefix" className="text-sm font-medium text-black dark:text-white">
                      Invoice Number Prefix
                    </Label>
                    <Input
                      id="invoicePrefix"
                      placeholder="INV"
                      value={settings.invoiceSettings.invoicePrefix}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          invoiceSettings: { ...prev.invoiceSettings, invoicePrefix: e.target.value },
                        }))
                      }
                      className="mt-1 h-12 text-base font-medium text-black"
                    />
                  </div>
                  <div>
                    <Label htmlFor="taxRate" className="text-sm font-medium text-black dark:text-white">
                      Default Tax Rate (%)
                    </Label>
                    <Input
                      id="taxRate"
                      type="number"
                      placeholder="10"
                      value={settings.invoiceSettings.taxRate}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          invoiceSettings: { ...prev.invoiceSettings, taxRate: Number(e.target.value) || 0 },
                        }))
                      }
                      className="mt-1 h-12 text-base font-medium text-black"
                    />
                  </div>
                  <div>
                    <Label htmlFor="paymentTerms" className="text-sm font-medium text-black dark:text-white">
                      Default Payment Terms
                    </Label>
                    <Input
                      id="paymentTerms"
                      placeholder="Net 30"
                      value={settings.invoiceSettings.defaultPaymentTerms}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          invoiceSettings: { ...prev.invoiceSettings, defaultPaymentTerms: e.target.value },
                        }))
                      }
                      className="mt-1 h-12 text-base font-medium text-black"
                    />
                  </div>
                  <div>
                    <Label htmlFor="defaultNotes" className="text-sm font-medium text-black dark:text-white">
                      Default Invoice Notes
                    </Label>
                    <Textarea
                      id="defaultNotes"
                      placeholder="Thank you for your business!"
                      value={settings.invoiceSettings.defaultNotes}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          invoiceSettings: { ...prev.invoiceSettings, defaultNotes: e.target.value },
                        }))
                      }
                      className="mt-1 min-h-[80px] text-base text-black"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg text-black dark:text-white">Email Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="emailSubject" className="text-sm font-medium text-black dark:text-white">
                      Default Email Subject
                    </Label>
                    <Input
                      id="emailSubject"
                      placeholder="Invoice {invoiceNumber} from {businessName}"
                      value={settings.emailSettings.defaultSubject}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          emailSettings: { ...prev.emailSettings, defaultSubject: e.target.value },
                        }))
                      }
                      className="mt-1 h-12 text-base font-medium text-black"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Use placeholders: {"{invoiceNumber}"}, {"{businessName}"}
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="emailMessage" className="text-sm font-medium text-black dark:text-white">
                      Default Email Message
                    </Label>
                    <Textarea
                      id="emailMessage"
                      placeholder="Dear {clientName}..."
                      value={settings.emailSettings.defaultMessage}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          emailSettings: { ...prev.emailSettings, defaultMessage: e.target.value },
                        }))
                      }
                      className="mt-1 min-h-[120px] text-base text-black"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Use placeholders: {"{clientName}"}, {"{invoiceNumber}"}, {"{currency}"}, {"{total}"},{" "}
                      {"{dueDate}"}, {"{businessName}"}
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="emailSignature" className="text-sm font-medium text-black dark:text-white">
                      Email Signature
                    </Label>
                    <Textarea
                      id="emailSignature"
                      placeholder="Best regards,\nYour Name\nYour Company"
                      value={settings.emailSettings.signature}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          emailSettings: { ...prev.emailSettings, signature: e.target.value },
                        }))
                      }
                      className="mt-1 min-h-[80px] text-base text-black"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg text-black dark:text-white">
                    <Palette className="h-5 w-5" />
                    Appearance & Theme
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-foreground">App Theme</Label>
                    <div className="flex gap-2 mt-2">
                      <Button
                        variant={theme === "light" ? "default" : "outline"}
                        size="sm"
                        className="flex-1 h-10"
                        onClick={() => toggleTheme("light")}
                      >
                        <Sun className="h-4 w-4 mr-2" />
                        Light
                      </Button>
                      <Button
                        variant={theme === "dark" ? "default" : "outline"}
                        size="sm"
                        className="flex-1 h-10"
                        onClick={() => toggleTheme("dark")}
                      >
                        <Moon className="h-4 w-4 mr-2" />
                        Dark
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground">Invoice Template Color</Label>
                    <div className="flex gap-2 mt-2">
                      <div className="text-sm text-muted-foreground italic">
                        Template colors removed - using plain design
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg text-black dark:text-white">
                    <Bell className="h-5 w-5" />
                    Notifications & Alerts
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium text-black dark:text-white">Email Notifications</Label>
                      <p className="text-xs text-muted-foreground">Get notified when invoices are sent</p>
                    </div>
                    <Button variant="outline" size="sm">
                      <Check className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium text-black dark:text-white">Payment Reminders</Label>
                      <p className="text-xs text-muted-foreground">Auto-remind clients about due payments</p>
                    </div>
                    <Button variant="outline" size="sm">
                      <Check className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium text-black dark:text-white">Invoice Backup</Label>
                      <p className="text-xs text-muted-foreground">Automatically backup invoice data</p>
                    </div>
                    <Button variant="outline" size="sm">
                      <Check className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg text-black dark:text-white">
                    <Database className="h-5 w-5" />
                    Data Management
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" className="h-12 flex-col gap-1 bg-transparent">
                      <Download className="h-4 w-4" />
                      <span className="text-xs">Export Data</span>
                    </Button>
                    <Button variant="outline" className="h-12 flex-col gap-1 bg-transparent">
                      <Upload className="h-4 w-4" />
                      <span className="text-xs">Import Data</span>
                    </Button>
                    <Button variant="outline" className="h-12 flex-col gap-1 bg-transparent">
                      <RefreshCw className="h-4 w-4" />
                      <span className="text-xs">Backup</span>
                    </Button>
                    <Button
                      variant="outline"
                      className="h-12 flex-col gap-1 text-red-600 border-red-200 bg-transparent"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="text-xs">Clear All</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg text-black dark:text-white">
                    <Shield className="h-5 w-5" />
                    Security & Privacy
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="appPassword" className="text-sm font-medium text-black dark:text-white">
                      App Lock PIN
                    </Label>
                    <Input
                      id="appPassword"
                      type="password"
                      placeholder="Set 4-digit PIN"
                      maxLength={4}
                      className="mt-1 h-12 text-base font-medium text-black"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Protect your app with a PIN code</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium text-black dark:text-white">Auto-lock App</Label>
                      <p className="text-xs text-muted-foreground">Lock app after 5 minutes of inactivity</p>
                    </div>
                    <Button variant="outline" size="sm">
                      <Check className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={() => {
                    alert("Settings saved successfully!")
                  }}
                  className="flex-1 h-12 text-base"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save All Settings
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    if (confirm("Reset all settings to default?")) {
                      alert("Settings reset to default!")
                    }
                  }}
                  className="h-12 px-6"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {currentView === "history" && (
            <div className="space-y-6 max-w-lg mx-auto">
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-lg text-black dark:text-white">
                      <History className="h-5 w-5" />
                      Invoice History
                    </CardTitle>
                    <Button onClick={createNewInvoice} size="sm" className="h-9 px-3">
                      <Plus className="h-4 w-4 mr-2" />
                      New
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search invoices..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 h-12 text-base text-black"
                    />
                  </div>

                  {filteredInvoices.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-black text-sm">
                        {savedInvoices.length === 0 ? "No invoices saved yet" : "No invoices match your search"}
                      </p>
                      <Button onClick={createNewInvoice} className="mt-4" size="sm">
                        Create Your First Invoice
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredInvoices.map((invoice) => (
                        <Card
                          key={invoice.id}
                          className="border border-border/50 hover:border-border transition-colors"
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs">
                                  {invoice.invoiceNumber}
                                </Badge>
                                <Badge
                                  variant={
                                    invoice.status === "paid"
                                      ? "default"
                                      : invoice.status === "sent"
                                        ? "secondary"
                                        : "outline"
                                  }
                                  className="text-xs"
                                >
                                  {invoice.status || "draft"}
                                </Badge>
                              </div>
                              <span className="text-sm font-medium text-black">₹{invoice.total.toFixed(2)}</span>
                            </div>

                            <div className="space-y-1 mb-3">
                              <p className="text-sm font-medium text-black">
                                {invoice.billTo.name || "Unnamed Client"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Created:{" "}
                                {invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : invoice.date}
                              </p>
                              <p className="text-xs text-muted-foreground">Due: {invoice.dueDate}</p>
                            </div>

                            <div className="flex gap-2">
                              <Button
                                onClick={() => loadInvoice(invoice)}
                                variant="outline"
                                size="sm"
                                className="flex-1 h-8 text-xs"
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                View
                              </Button>
                              <Button
                                onClick={() => {
                                  loadInvoice(invoice)
                                  // Create a copy with new invoice number
                                  setTimeout(() => {
                                    setInvoiceData((prev) => ({
                                      ...prev,
                                      id: undefined,
                                      invoiceNumber: `INV-${Date.now()}`,
                                      date: new Date().toISOString().split("T")[0],
                                    }))
                                  }, 100)
                                }}
                                variant="outline"
                                size="sm"
                                className="flex-1 h-8 text-xs"
                              >
                                <Plus className="h-3 w-3 mr-1" />
                                Copy
                              </Button>
                              <Button
                                onClick={() => deleteInvoice(invoice.id!)}
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {currentView === "form" && (
            <div className="space-y-6 max-w-lg mx-auto">
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg text-black dark:text-white">
                    <FileText className="h-5 w-5" />
                    Invoice Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="invoiceNumber" className="text-sm font-medium text-black dark:text-white">
                        Invoice Number
                      </Label>
                      <Input
                        id="invoiceNumber"
                        value={invoiceData.invoiceNumber}
                        onChange={(e) => setInvoiceData((prev) => ({ ...prev, invoiceNumber: e.target.value }))}
                        className="mt-1 h-12 text-base text-black"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="date" className="text-sm font-medium text-black dark:text-white">
                          Date
                        </Label>
                        <Input
                          id="date"
                          type="date"
                          value={invoiceData.date}
                          onChange={(e) => setInvoiceData((prev) => ({ ...prev, date: e.target.value }))}
                          className="mt-1 h-12 text-base text-black"
                        />
                      </div>
                      <div>
                        <Label htmlFor="dueDate" className="text-sm font-medium text-black dark:text-white">
                          Due Date
                        </Label>
                        <Input
                          id="dueDate"
                          type="date"
                          value={invoiceData.dueDate}
                          onChange={(e) => setInvoiceData((prev) => ({ ...prev, dueDate: e.target.value }))}
                          className="mt-1 h-12 text-base text-black"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg text-black dark:text-white">Your Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="fromName" className="text-sm font-medium text-black dark:text-white">
                      Name/Company
                    </Label>
                    <Input
                      id="fromName"
                      placeholder="Your name or company"
                      value={invoiceData.billFrom.name}
                      onChange={(e) =>
                        setInvoiceData((prev) => ({
                          ...prev,
                          billFrom: { ...prev.billFrom, name: e.target.value },
                        }))
                      }
                      className="mt-1 h-12 text-base font-medium text-black placeholder:text-muted-foreground/60 border-2 focus:border-primary"
                    />
                  </div>
                  <div>
                    <Label htmlFor="fromEmail" className="text-sm font-medium text-black dark:text-white">
                      Email
                    </Label>
                    <Input
                      id="fromEmail"
                      type="email"
                      placeholder="your.email@example.com"
                      value={invoiceData.billFrom.email}
                      onChange={(e) =>
                        setInvoiceData((prev) => ({
                          ...prev,
                          billFrom: { ...prev.billFrom, email: e.target.value },
                        }))
                      }
                      className="mt-1 h-12 text-base font-medium text-black placeholder:text-muted-foreground/60 border-2 focus:border-primary"
                    />
                  </div>
                  <div>
                    <Label htmlFor="fromAddress" className="text-sm font-medium text-black dark:text-white">
                      Address
                    </Label>
                    <Textarea
                      id="fromAddress"
                      placeholder="Your business address"
                      value={invoiceData.billFrom.address}
                      onChange={(e) =>
                        setInvoiceData((prev) => ({
                          ...prev,
                          billFrom: { ...prev.billFrom, address: e.target.value },
                        }))
                      }
                      className="mt-1 min-h-[100px] text-base text-black"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg text-black dark:text-white">Client Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="toName" className="text-sm font-medium text-black dark:text-white">
                      Name/Company
                    </Label>
                    <Input
                      id="toName"
                      placeholder="Client name or company"
                      value={invoiceData.billTo.name}
                      onChange={(e) =>
                        setInvoiceData((prev) => ({
                          ...prev,
                          billTo: { ...prev.billTo, name: e.target.value },
                        }))
                      }
                      className="mt-1 h-12 text-base font-medium text-black placeholder:text-muted-foreground/60 border-2 focus:border-primary"
                    />
                  </div>
                  <div>
                    <Label htmlFor="toEmail" className="text-sm font-medium text-black dark:text-white">
                      Email
                    </Label>
                    <Input
                      id="toEmail"
                      type="email"
                      placeholder="client.email@example.com"
                      value={invoiceData.billTo.email}
                      onChange={(e) =>
                        setInvoiceData((prev) => ({
                          ...prev,
                          billTo: { ...prev.billTo, email: e.target.value },
                        }))
                      }
                      className="mt-1 h-12 text-base font-medium text-black placeholder:text-muted-foreground/60 border-2 focus:border-primary"
                    />
                  </div>
                  <div>
                    <Label htmlFor="toAddress" className="text-sm font-medium text-black dark:text-white">
                      Address
                    </Label>
                    <Textarea
                      id="toAddress"
                      placeholder="Client address"
                      value={invoiceData.billTo.address}
                      onChange={(e) =>
                        setInvoiceData((prev) => ({
                          ...prev,
                          billTo: { ...prev.billTo, address: e.target.value },
                        }))
                      }
                      className="mt-1 min-h-[100px] text-base text-black"
                    />
                  </div>
                </CardContent>
              </Card>

              <CardHeader className="pb-4">
                <CardTitle className="flex items-center justify-between text-lg text-black dark:text-white">
                  Items
                  <Button onClick={addItem} size="sm" className="h-9 px-3">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Item
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {invoiceData.items.map((item, index) => (
                    <div key={item.id} className="space-y-3 p-4 border rounded-lg bg-card">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-foreground">Item {index + 1}</span>
                        <Button
                          onClick={() => removeItem(item.id)}
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <Label htmlFor={`item-name-${item.id}`} className="text-sm font-medium text-foreground">
                            Item Name
                          </Label>
                          <Input
                            id={`item-name-${item.id}`}
                            placeholder="Enter item name"
                            value={item.description}
                            onChange={(e) => updateItem(item.id, "description", e.target.value)}
                            className="mt-1"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label htmlFor={`item-quantity-${item.id}`} className="text-sm font-medium text-foreground">
                              Quantity
                            </Label>
                            <Input
                              id={`item-quantity-${item.id}`}
                              type="number"
                              min="1"
                              placeholder="1"
                              value={item.quantity}
                              onChange={(e) => updateItem(item.id, "quantity", Number.parseInt(e.target.value) || 1)}
                              className="mt-1"
                            />
                          </div>

                          <div>
                            <Label htmlFor={`item-rate-${item.id}`} className="text-sm font-medium text-foreground">
                              Rate (₹)
                            </Label>
                            <Input
                              id={`item-rate-${item.id}`}
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="0.00"
                              value={item.rate}
                              onChange={(e) => updateItem(item.id, "rate", Number.parseFloat(e.target.value) || 0)}
                              className="mt-1"
                            />
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-2 border-t">
                          <span className="text-sm text-muted-foreground">
                            {item.quantity} × ₹{item.rate.toFixed(2)}
                          </span>
                          <span className="font-semibold text-foreground">Amount: ₹{item.amount.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {invoiceData.items.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No items added yet</p>
                      <p className="text-sm">Click "Add Item" to get started</p>
                    </div>
                  )}
                </div>

                <Button onClick={calculateTotals} className="mt-6 w-full h-12 text-base" variant="secondary">
                  Calculate Totals
                </Button>
              </CardContent>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg text-black dark:text-white">Additional Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={invoiceData.notes}
                    onChange={(e) => setInvoiceData((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder="Payment terms, thank you message, etc."
                    rows={4}
                    className="text-base text-black"
                  />
                </CardContent>
              </Card>

              <div className="flex gap-3 pt-4">
                <Button onClick={saveInvoice} variant="outline" className="flex-1 h-12 text-base bg-transparent">
                  <FileText className="h-4 w-4 mr-2" />
                  Save
                </Button>
                <Button onClick={() => setCurrentView("preview")} variant="outline" className="flex-1 h-12 text-base">
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                <Dialog open={isEmailModalOpen} onOpenChange={setIsEmailModalOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={openEmailModal} variant="outline" className="flex-1 h-12 text-base bg-transparent">
                      <Mail className="h-4 w-4 mr-2" />
                      Send
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px] mx-4">
                    <DialogHeader>
                      <DialogTitle className="text-lg text-black dark:text-white">Send Invoice via Email</DialogTitle>
                      <DialogDescription className="text-sm text-black dark:text-white">
                        Send this invoice directly to your client's email address.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="email-to" className="text-sm text-black dark:text-white">
                          To
                        </Label>
                        <Input
                          id="email-to"
                          type="email"
                          placeholder="client@example.com"
                          value={emailData.to}
                          onChange={(e) => setEmailData((prev) => ({ ...prev, to: e.target.value }))}
                          className="text-sm text-black"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="email-subject" className="text-sm text-black dark:text-white">
                          Subject
                        </Label>
                        <Input
                          id="email-subject"
                          value={emailData.subject}
                          onChange={(e) => setEmailData((prev) => ({ ...prev, subject: e.target.value }))}
                          className="text-sm text-black"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="email-message" className="text-sm text-black dark:text-white">
                          Message
                        </Label>
                        <Textarea
                          id="email-message"
                          rows={6}
                          value={emailData.message}
                          onChange={(e) => setEmailData((prev) => ({ ...prev, message: e.target.value }))}
                          className="text-sm text-black"
                        />
                      </div>
                    </div>
                    <DialogFooter className="flex-col sm:flex-row gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsEmailModalOpen(false)}
                        className="w-full sm:w-auto text-sm"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        onClick={sendEmail}
                        disabled={isEmailSending || !emailData.to || !emailData.subject}
                        className="w-full sm:w-auto text-sm"
                      >
                        {isEmailSending ? "Sending..." : "Send Invoice"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          )}

          {currentView === "preview" && (
            <div className="max-w-lg mx-auto">
              <Card className="shadow-lg border-0">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg text-black dark:text-white">Invoice Preview</CardTitle>
                    <div className="flex gap-2">
                      <Dialog open={isEmailModalOpen} onOpenChange={setIsEmailModalOpen}>
                        <DialogTrigger asChild>
                          <Button onClick={openEmailModal} size="sm" className="h-9 bg-transparent">
                            <Mail className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="mx-4 max-w-[calc(100vw-2rem)]">
                          <DialogHeader>
                            <DialogTitle className="text-lg text-black dark:text-white">
                              Send Invoice via Email
                            </DialogTitle>
                            <DialogDescription className="text-sm text-black dark:text-white">
                              Send this invoice directly to your client's email address.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                              <Label htmlFor="email-to" className="text-sm font-medium text-black dark:text-white">
                                To
                              </Label>
                              <Input
                                id="email-to"
                                type="email"
                                placeholder="client@example.com"
                                value={emailData.to}
                                onChange={(e) => setEmailData((prev) => ({ ...prev, to: e.target.value }))}
                                className="h-12 text-base text-black"
                              />
                            </div>
                            <div className="grid gap-2">
                              <Label htmlFor="email-subject" className="text-sm font-medium text-black dark:text-white">
                                Subject
                              </Label>
                              <Input
                                id="email-subject"
                                value={emailData.subject}
                                onChange={(e) => setEmailData((prev) => ({ ...prev, subject: e.target.value }))}
                                className="h-12 text-base text-black"
                              />
                            </div>
                            <div className="grid gap-2">
                              <Label htmlFor="email-message" className="text-sm font-medium text-black dark:text-white">
                                Message
                              </Label>
                              <Textarea
                                id="email-message"
                                rows={6}
                                value={emailData.message}
                                onChange={(e) => setEmailData((prev) => ({ ...prev, message: e.target.value }))}
                                className="text-base text-black"
                              />
                            </div>
                          </div>
                          <DialogFooter className="flex gap-3">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setIsEmailModalOpen(false)}
                              className="flex-1 h-12 text-base"
                            >
                              Cancel
                            </Button>
                            <Button
                              type="button"
                              onClick={sendEmail}
                              disabled={isEmailSending || !emailData.to || !emailData.subject}
                              className="flex-1 h-12 text-base"
                            >
                              {isEmailSending ? "Sending..." : "Send"}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      <Button onClick={downloadInvoice} size="sm" className="h-9">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div id="invoice-preview" className="bg-white p-6 rounded-lg border min-h-[600px]">
                    <div className="text-center mb-8">
                      <h2 className="text-3xl font-bold text-black" style={{ fontFamily: "var(--font-playfair)" }}>
                        INVOICE
                      </h2>
                      <Badge variant="secondary" className="mt-2">
                        {invoiceData.invoiceNumber}
                      </Badge>
                    </div>

                    <div className="space-y-6 mb-8">
                      <div>
                        <h3 className="font-semibold text-sm text-black mb-3">FROM</h3>
                        <div className="text-sm space-y-1">
                          <p className="font-medium text-black">
                            {invoiceData.billFrom.name || (
                              <span className="text-muted-foreground italic">Enter your name in the form</span>
                            )}
                          </p>
                          <p className="text-black">
                            {invoiceData.billFrom.email || (
                              <span className="text-muted-foreground italic">Enter your email</span>
                            )}
                          </p>
                          <p className="whitespace-pre-line text-black">
                            {invoiceData.billFrom.address || (
                              <span className="text-muted-foreground italic">Enter your address</span>
                            )}
                          </p>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-semibold text-sm text-black mb-3">TO</h3>
                        <div className="text-sm space-y-1">
                          <p className="font-medium text-black">
                            {invoiceData.billTo.name || (
                              <span className="text-muted-foreground italic">Enter client name in the form</span>
                            )}
                          </p>
                          <p className="text-black">
                            {invoiceData.billTo.email || (
                              <span className="text-muted-foreground italic">Enter client email</span>
                            )}
                          </p>
                          <p className="whitespace-pre-line text-black">
                            {invoiceData.billTo.address || (
                              <span className="text-muted-foreground italic">Enter client address</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm mb-8">
                      <div>
                        <span className="text-black">Date:</span>
                        <p className="font-medium text-black">{invoiceData.date}</p>
                      </div>
                      <div>
                        <span className="text-black">Due Date:</span>
                        <p className="font-medium text-black">{invoiceData.dueDate}</p>
                      </div>
                    </div>

                    <Separator className="mb-6" />

                    <div className="space-y-4 mb-6">
                      {invoiceData.items.map((item) => (
                        <div key={item.id} className="space-y-2 p-3 border rounded-lg">
                          <div className="font-medium text-sm text-black">{item.description || "Item description"}</div>
                          <div className="flex justify-between text-sm">
                            <span className="text-black">
                              {item.quantity} × ₹{item.rate.toFixed(2)}
                            </span>
                            <span className="font-medium text-black">₹{item.amount.toFixed(2)}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <Separator className="mb-6" />

                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between text-sm">
                        <span className="text-black">Subtotal:</span>
                        <span className="text-black">
                          {settings.invoiceSettings.currency}
                          {invoiceData.subtotal.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-black">Tax ({settings.invoiceSettings.taxRate}%):</span>
                        <span className="text-black">
                          {settings.invoiceSettings.currency}
                          {invoiceData.tax.toFixed(2)}
                        </span>
                      </div>
                      <Separator />
                      <div className="flex justify-between text-lg font-bold">
                        <span className="text-black">Total:</span>
                        <span className="text-black">
                          {settings.invoiceSettings.currency}
                          {invoiceData.total.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {invoiceData.notes && (
                      <>
                        <Separator className="mb-4" />
                        <div>
                          <h3 className="font-semibold text-sm text-black mb-2">Notes</h3>
                          <p className="text-sm whitespace-pre-line text-black">{invoiceData.notes}</p>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3 mt-6">
                <Button onClick={() => setCurrentView("form")} variant="outline" className="flex-1 h-12 text-base">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                <Button onClick={downloadInvoice} className="flex-1 h-12 text-base">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showSidebar && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setShowSidebar(false)} />
      )}
    </div>
  )
}
