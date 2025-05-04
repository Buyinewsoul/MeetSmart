import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import jsPDF from "jspdf";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export function formatTime(dateString: string): string {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: true
  }).format(date);
}

export function formatDuration(seconds: number): string {
  if (!seconds || seconds < 60) return 'Less than a minute';
  
  const minutes = Math.floor(seconds / 60);
  return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
}

export function truncateText(text: string, maxLength: number): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  
  return text.slice(0, maxLength) + '...';
}

export async function downloadMeetingMinutes(meetingTitle: string, content: string) {
  const doc = new jsPDF();
  
  // Set title
  doc.setFontSize(20);
  doc.text(meetingTitle, 20, 20);
  
  // Set content
  doc.setFontSize(12);
  
  // Handle content wrapping
  const textWidth = doc.internal.pageSize.width - 40; // 20mm margins on both sides
  const splitContent = doc.splitTextToSize(content, textWidth);
  
  doc.text(splitContent, 20, 30);
  
  // Save the PDF
  const filename = meetingTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '_minutes.pdf';
  doc.save(filename);
}

export function base64Encode(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(',')[1];
      resolve(base64);
    };
    reader.onerror = () => {
      reject(new Error('Failed to read file as base64'));
    };
    reader.readAsDataURL(blob);
  });
}
