<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TicketSent extends Notification
{
    protected $ticketInstance;

    /**
     * Create a new notification instance.
     */
    public function __construct($ticketInstance)
    {
        $this->ticketInstance = $ticketInstance;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('emails.ticket_pdf', [
            'ticketInstance' => $this->ticketInstance,
            'event' => $this->ticketInstance->ticket->event,
            'user' => $notifiable
        ]);

        return (new MailMessage)
            ->subject('Your Ticket for ' . $this->ticketInstance->ticket->event->title)
            ->greeting('Hello ' . $notifiable->name . '!')
            ->line('Thank you for your purchase. Your ticket is attached as a PDF.')
            ->line('Please present the QR code in the attached PDF at the entrance.')
            ->attachData($pdf->output(), 'ticket-' . $this->ticketInstance->qr_code . '.pdf', [
                'mime' => 'application/pdf',
            ]);
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            //
        ];
    }
}
