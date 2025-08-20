import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { emailData, invoiceData } = await request.json()

    const resendApiKey = process.env.RESEND_API_KEY

    if (!resendApiKey) {
      console.error("RESEND_API_KEY environment variable is not set")
      return NextResponse.json(
        {
          success: false,
          message: "Email service not configured. Please add RESEND_API_KEY to environment variables.",
        },
        { status: 500 },
      )
    }

    // Validate required fields
    if (!emailData?.to || !invoiceData?.invoiceNumber) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing required fields: recipient email or invoice number",
        },
        { status: 400 },
      )
    }

    // Generate invoice HTML for email
    const invoiceHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Invoice #${invoiceData.invoiceNumber}</title>
      </head>
      <body style="margin: 0; padding: 20px; background-color: #f4f4f4; font-family: Arial, sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 40px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #007cba; padding-bottom: 20px;">
            <h1 style="color: #007cba; margin: 0; font-size: 28px;">INVOICE</h1>
            <p style="color: #666; margin: 5px 0; font-size: 18px;">#${invoiceData.invoiceNumber}</p>
          </div>

          <!-- Greeting -->
          <p style="font-size: 16px; margin-bottom: 20px;">
            Dear ${invoiceData.billTo?.name || "Valued Customer"},
          </p>
          
          <p style="font-size: 16px; margin-bottom: 30px; line-height: 1.6;">
            ${emailData.message || "Thank you for your business! Please find your invoice details below."}
          </p>
          
          <!-- Invoice Details -->
          <div style="background: #f8f9fa; padding: 25px; margin: 30px 0; border-radius: 8px; border-left: 4px solid #007cba;">
            <h3 style="margin-top: 0; color: #333; font-size: 20px;">Invoice Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555;">Invoice Number:</td>
                <td style="padding: 8px 0; color: #333;">${invoiceData.invoiceNumber}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555;">Date:</td>
                <td style="padding: 8px 0; color: #333;">${invoiceData.date || new Date().toLocaleDateString()}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555;">Due Date:</td>
                <td style="padding: 8px 0; color: #333;">${invoiceData.dueDate || "Upon receipt"}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555; font-size: 18px;">Total Amount:</td>
                <td style="padding: 8px 0; color: #007cba; font-weight: bold; font-size: 18px;">₹${invoiceData.total || "0"}</td>
              </tr>
            </table>
          </div>

          <!-- Items Section -->
          ${invoiceData.items && invoiceData.items.length > 0 ? `
          <div style="margin: 30px 0;">
            <h4 style="color: #333; font-size: 18px; margin-bottom: 15px;">Invoice Items:</h4>
            <div style="border: 1px solid #ddd; border-radius: 8px; overflow: hidden;">
              <div style="background: #007cba; color: white; padding: 15px; font-weight: bold;">
                <div style="display: flex; justify-content: space-between;">
                  <span>Description</span>
                  <span>Amount</span>
                </div>
              </div>
              ${invoiceData.items.map((item, index) => `
                <div style="padding: 15px; border-bottom: ${index < invoiceData.items.length - 1 ? '1px solid #eee' : 'none'}; background: ${index % 2 === 0 ? '#fff' : '#f9f9f9'};">
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                      <strong style="color: #333; font-size: 16px;">${item.description || 'Service'}</strong><br>
                      <span style="color: #666; font-size: 14px;">Qty: ${item.quantity || 1} × ₹${item.rate || 0}</span>
                    </div>
                    <div style="font-weight: bold; color: #007cba; font-size: 16px;">
                      ₹${item.amount || 0}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
          ` : ''}

          <!-- Payment Instructions -->
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 20px; margin: 30px 0; border-radius: 8px;">
            <h4 style="margin-top: 0; color: #856404;">Payment Instructions:</h4>
            <p style="margin: 0; color: #856404;">Please make payment by the due date. Contact us if you have any questions about this invoice.</p>
          </div>

          <!-- Footer -->
          <div style="margin-top: 40px; padding-top: 30px; border-top: 1px solid #eee; text-align: center;">
            <p style="margin: 10px 0; color: #333; font-size: 16px;">
              Best regards,<br>
              <strong>${invoiceData.billFrom?.name || "Your Company"}</strong>
            </p>
            ${invoiceData.billFrom?.email ? `<p style="color: #666; margin: 5px 0;">${invoiceData.billFrom.email}</p>` : ''}
            ${invoiceData.billFrom?.phone ? `<p style="color: #666; margin: 5px 0;">${invoiceData.billFrom.phone}</p>` : ''}
          </div>

          <div style="margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px; text-align: center;">
            <p style="margin: 0; color: #666; font-size: 14px;">
              This is an automated invoice. Please keep this for your records.
            </p>
          </div>
        </div>
      </body>
      </html>
    `

    // Send email using Resend API with default domain
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Invoice System <onboarding@resend.dev>", // Using Resend's default verified domain
        to: Array.isArray(emailData.to) ? emailData.to : [emailData.to],
        subject: emailData.subject || `Invoice #${invoiceData.invoiceNumber} from ${invoiceData.billFrom?.name || 'Your Company'}`,
        html: invoiceHtml,
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      console.error("Resend API error:", result)
      return NextResponse.json(
        {
          success: false,
          message: `Email service error: ${result.message || "Unknown error"}`,
          error: result
        },
        { status: response.status },
      )
    }

    console.log("Email sent successfully:", result.id)

    return NextResponse.json({
      success: true,
      message: "Invoice sent successfully",
      emailId: result.id,
    })
  } catch (error) {
    console.error("Error sending invoice:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to send invoice. Please try again.",
        error: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 },
    )
  }
}