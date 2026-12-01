'use client';

import React, { useState } from 'react';
import { api } from '@/services/api';
import { Reservation } from '@cafe/shared-types';
import { Calendar, Users, Clock, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

const TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '12:00 PM',
  '01:30 PM',
  '03:00 PM',
  '04:30 PM',
  '06:00 PM',
  '07:30 PM',
  '09:00 PM',
];

export default function ReservationsPage() {
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [reservationDate, setReservationDate] = useState(
    new Date().toISOString().split('T')[0],
  );
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[2]);
  const [partySize, setPartySize] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedReservation, setConfirmedReservation] = useState<Reservation | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!guestName.trim() || !guestEmail.trim() || !guestPhone.trim()) {
      setError('Please complete all contact details.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await api.createReservation({
        guestName,
        guestEmail,
        guestPhone,
        reservationDate,
        timeSlot,
        partySize,
        specialRequests: specialRequests || undefined,
      });

      setConfirmedReservation(res);
    } catch (err: any) {
      setError(err.message || 'Slot is currently full. Please pick another time.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cafe-950 py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs uppercase tracking-widest text-cafe-gold font-semibold flex items-center justify-center gap-1.5 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-cafe-gold" />
          <span>Atelier Hospitality</span>
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl text-cafe-100 font-bold mb-4">
          Reserve an Atelier Table
        </h1>
        <p className="text-cafe-300 text-sm sm:text-base font-light">
          Whether for quiet afternoon reading, business meetings, or artisanal tasting flights, our hosts prepare your table with care.
        </p>
      </div>

      {confirmedReservation ? (
        /* Booking Confirmation Card */
        <div className="glass-panel rounded-3xl p-8 sm:p-12 border border-emerald-500/40 text-center max-w-xl mx-auto animate-in zoom-in-95 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-center text-emerald-400 mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold">
            Reservation Confirmed
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-cafe-100 font-bold mt-1 mb-4">
            We Look Forward to Welcoming You
          </h2>

          <div className="p-5 rounded-2xl bg-cafe-900/80 border border-cafe-800 text-xs text-cafe-300 space-y-3 mb-8 text-left">
            <div className="flex justify-between">
              <span className="text-cafe-400">Guest</span>
              <span className="font-semibold text-cafe-100">{confirmedReservation.guestName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-cafe-400">Date</span>
              <span className="text-cafe-gold font-semibold">{confirmedReservation.reservationDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-cafe-400">Time Slot</span>
              <span className="text-cafe-gold font-semibold">{confirmedReservation.timeSlot}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-cafe-400">Party Size</span>
              <span>{confirmedReservation.partySize} Guests</span>
            </div>
            {confirmedReservation.specialRequests && (
              <div className="pt-2 border-t border-cafe-850">
                <span className="text-cafe-400">Notes:</span>
                <p className="italic text-cafe-300 mt-0.5">{confirmedReservation.specialRequests}</p>
              </div>
            )}
          </div>

          <button
            onClick={() => setConfirmedReservation(null)}
            className="px-8 py-3 rounded-full bg-cafe-gold text-cafe-950 font-bold text-xs hover:brightness-110 shadow-lg transition-all"
          >
            Make Another Reservation
          </button>
        </div>
      ) : (
        /* Reservation Form */
        <form
          onSubmit={handleSubmit}
          className="glass-panel rounded-3xl p-6 sm:p-10 border border-cafe-gold/30 shadow-2xl space-y-8"
        >
          {error && (
            <div className="p-4 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-200 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Date & Party Size */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-cafe-300 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cafe-gold" />
                <span>Reservation Date</span>
              </label>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={reservationDate}
                onChange={(e) => setReservationDate(e.target.value)}
                className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-3 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-cafe-300 mb-2 flex items-center gap-2">
                <Users className="w-4 h-4 text-cafe-gold" />
                <span>Number of Guests</span>
              </label>
              <select
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value))}
                className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-3 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'Guest (Solo Tasting)' : 'Guests'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 2. Time Slot Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-cafe-300 mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-cafe-gold" />
              <span>Select Seating Time Slot</span>
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={`py-3 px-2 rounded-xl text-xs font-semibold border transition-all text-center ${
                    timeSlot === slot
                      ? 'bg-cafe-gold/20 border-cafe-gold text-cafe-100 shadow-md'
                      : 'bg-cafe-900 border-cafe-800 text-cafe-400 hover:border-cafe-700'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Guest Contact */}
          <div className="space-y-4 pt-4 border-t border-cafe-850">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cafe-300">
              Host Details
            </h3>

            <div>
              <label className="block text-xs text-cafe-400 mb-1">Full Name *</label>
              <input
                type="text"
                placeholder="Eleanor Vance"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-cafe-400 mb-1">Email Address *</label>
                <input
                  type="email"
                  placeholder="eleanor@example.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-cafe-400 mb-1">Mobile Phone *</label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-cafe-400 mb-1">
                Special Requests or Dietary Notes (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Quiet booth by the window, celebration dessert, high chair needed"
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
              />
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 font-bold text-sm tracking-wide hover:brightness-110 shadow-xl transition-all disabled:opacity-50"
          >
            {isSubmitting ? 'Verifying Capacity & Confirming...' : 'Confirm Table Reservation'}
          </button>
        </form>
      )}
    </div>
  );
}
