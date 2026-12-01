'use client';

import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, Compass } from 'lucide-react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-cafe-950 py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="text-xs uppercase tracking-widest text-cafe-gold font-semibold flex items-center justify-center gap-1.5 mb-3">
          <Compass className="w-3.5 h-3.5 text-cafe-gold" />
          <span>Atelier Concierge</span>
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl text-cafe-100 font-bold mb-4">
          Location & Hours
        </h1>
        <p className="text-cafe-300 text-sm sm:text-base font-light">
          Visit our flagship roasting atelier or reach out for private tasting bookings, corporate roasts, and events.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Contact Info & Hours */}
        <div className="lg:col-span-5 space-y-8">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
            <h3 className="font-serif text-xl text-cafe-100 font-semibold pb-3 border-b border-cafe-850">
              Atelier Coordinates
            </h3>

            <div className="space-y-4 text-sm text-cafe-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-cafe-gold shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-cafe-100">Physical Address</h4>
                  <p className="text-xs text-cafe-400 mt-0.5">
                    104 Heritage Quarter, Arts & Roasting District
                  </p>
                  <p className="text-xs text-cafe-500">Valet parking available at North Courtyard.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-cafe-gold shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-cafe-100">Telephone</h4>
                  <p className="text-xs text-cafe-400 mt-0.5">+91 98765 43210</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-cafe-gold shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-cafe-100">Concierge Desk</h4>
                  <p className="text-xs text-cafe-400 mt-0.5">concierge@artisan3dcafe.com</p>
                </div>
              </div>
            </div>
          </div>

          {/* Operating Hours Card */}
          <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
            <h3 className="font-serif text-lg text-cafe-100 font-semibold flex items-center gap-2 pb-3 border-b border-cafe-850">
              <Clock className="w-4 h-4 text-cafe-gold" />
              <span>Brewing Schedule</span>
            </h3>

            <div className="space-y-2 text-xs text-cafe-300">
              <div className="flex justify-between py-1 border-b border-cafe-900">
                <span>Monday – Thursday</span>
                <span className="text-cafe-gold font-semibold">07:30 AM – 10:00 PM</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cafe-900">
                <span>Friday</span>
                <span className="text-cafe-gold font-semibold">07:30 AM – 11:00 PM</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cafe-900">
                <span>Saturday</span>
                <span className="text-cafe-gold font-semibold">08:00 AM – 11:00 PM</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Sunday</span>
                <span className="text-cafe-gold font-semibold">08:30 AM – 09:00 PM</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-cafe-gold/30 shadow-2xl">
            <h3 className="font-serif text-2xl text-cafe-100 font-bold mb-2">
              Send an Inquiry
            </h3>
            <p className="text-xs text-cafe-400 mb-8">
              We respond to all concierge messages within 4 business hours.
            </p>

            {submitted ? (
              <div className="py-12 text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
                <h4 className="font-serif text-xl text-cafe-100 font-bold mb-2">
                  Message Dispatched
                </h4>
                <p className="text-xs text-cafe-400 max-w-sm mx-auto">
                  Thank you, {name}. Our atelier manager will get in touch shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-cafe-400 mb-1">Your Name *</label>
                    <input
                      type="text"
                      placeholder="Julian Hayes"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-cafe-400 mb-1">Email Address *</label>
                    <input
                      type="email"
                      placeholder="julian@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-cafe-400 mb-1">Subject</label>
                  <input
                    type="text"
                    placeholder="Private Tasting Flight / Corporate Inquiry"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs text-cafe-400 mb-1">Message *</label>
                  <textarea
                    rows={4}
                    placeholder="Tell us how we can assist you..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 font-bold text-xs tracking-wide hover:brightness-110 shadow-xl transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Transmit Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
