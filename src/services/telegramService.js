export const sendTelegramNotification = async (clientName, ticketTitle, priority, ticketLink, newStatus, assigneeName) => {
  const botToken = import.meta.env.VITE_TELEGRAM_BOT_TOKEN;
  const chatId = import.meta.env.VITE_TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.warn('Telegram Bot Token or Chat ID is not configured in .env');
    return { success: false, error: 'Telegram configuration missing' };
  }

  // Telegram tag format
  let assigneeTag = assigneeName;
  if (assigneeName === 'Masman6' || assigneeName.includes('Achmad') || assigneeName === 'Mike Ross') {
    assigneeTag = '@Masman6';
  } else {
    assigneeTag = `@${assigneeName.replace(/\s+/g, '')}`; 
  }
  
  // Map P1, P2, P3 to text if needed
  let priorityText = priority;
  if (priority === 'P1') priorityText = 'Urgent';
  if (priority === 'P2') priorityText = 'High';
  if (priority === 'P3') priorityText = 'Medium';
  if (priority === 'P4') priorityText = 'Low';

  let headerMessage = '';
  let footerMessage = '';

  switch (newStatus.toLowerCase()) {
    case 'pending':
    case 'open':
      headerMessage = `\n<b>Status : Pending ⚪️</b>\n\nHalo ${assigneeTag}, ada tiket baru yang masuk.`;
      footerMessage = `Detail tiket cek melalui link di atas ya.`;
      break;
    case 'in progress':
      headerMessage = `\n<b>Status : In Progress 🟠</b>\n\nHalo ${assigneeTag}, tiket berikut:`;
      footerMessage = `Sudah masuk ke tahap pengerjaan.`;
      break;
    case 'in review':
      headerMessage = `\n<b>Status : In Review 🔵</b>\n\nHalo ${assigneeTag}, tiket berikut:`;
      footerMessage = `Sudah masuk ke tahap review.`;
      break;
    case 'unresolved':
      headerMessage = `\n<b>Status : Unresolved 🔴</b>\n\nHalo ${assigneeTag}, tiket berikut:`;
      footerMessage = `Ditemukan kendala pada tiket ini. Detail kendala bisa dicek melalui link tiket yang tersedia.`;
      break;
    case 'completed':
    case 'done':
      headerMessage = `\n<b>Status : Completed 🟢</b>\n\nHalo ${assigneeTag}, tiket berikut:`;
      footerMessage = `Sudah diselesaikan reviewnya dan tidak ditemukan kendala, Terima kasih.`;
      break;
    default:
      headerMessage = `\n<b>Status : ${newStatus} ℹ️</b>\n\nHalo ${assigneeTag}, tiket berikut diupdate:`;
      footerMessage = `Silakan cek link di atas.`;
  }

  const text = `${headerMessage}

Client : ${clientName}
Judul Tiket : ${ticketTitle}
Priority : ${priorityText}
Link Tiket : ${ticketLink}

${footerMessage}`;

  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: 'HTML',
      }),
    });

    const data = await response.json();
    if (data.ok) {
      return { success: true };
    } else {
      return { success: false, error: data.description };
    }
  } catch (error) {
    console.error('Error sending Telegram notification:', error);
    return { success: false, error: error.message };
  }
};
