import React, { useState } from 'react';
import { useProfile } from '../context/ProfileContext';

const steps = [0, 1, 2];

function StepIndicator({ currentStep }) {
  return (
    <div className="flex items-center justify-center gap-3 mb-8">
      {steps.map((step) => (
        <div key={step} className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500 ${
              step < currentStep
                ? 'bg-emerald-500 text-white shadow-lg'
                : step === currentStep
                ? 'bg-emerald-500 text-white shadow-lg scale-110'
                : 'bg-slate-200 text-slate-400'
            }`}
          >
            {step < currentStep ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              step + 1
            )}
          </div>
          {step < steps.length - 1 && (
            <div
              className={`w-12 h-1 rounded-full transition-all duration-500 ${
                step < currentStep ? 'bg-emerald-500' : 'bg-slate-200'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function WelcomeStep({ onNext }) {
  return (
    <div className="animate-fade-in text-center px-4">
      <div className="mb-6">
        <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
          <span className="text-5xl">🌿</span>
        </div>
        <h1 className="text-4xl font-extrabold text-emerald-700 mb-2">QuitSpark</h1>
        <p className="text-slate-500 text-lg font-medium">Jouw pad naar een rookvrij leven</p>
      </div>
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg mb-8 max-w-md mx-auto">
        <p className="text-slate-700 leading-relaxed text-base">
          Welkom bij <span className="font-bold text-emerald-600">QuitSpark</span>! Deze app helpt je om te stoppen met roken
          door je voortgang bij te houden, je te motiveren en je gezondheidsverbetering zichtbaar te maken.
        </p>
        <div className="mt-4 space-y-2 text-left">
          <div className="flex items-center gap-3 text-slate-600">
            <span className="text-emerald-500 text-lg">&#10003;</span>
            <span>Houd je rookvrije dagen bij</span>
          </div>
          <div className="flex items-center gap-3 text-slate-600">
            <span className="text-emerald-500 text-lg">&#10003;</span>
            <span>Zie hoeveel geld je bespaart</span>
          </div>
          <div className="flex items-center gap-3 text-slate-600">
            <span className="text-emerald-500 text-lg">&#10003;</span>
            <span>Volg je gezondheidsverbetering</span>
          </div>
          <div className="flex items-center gap-3 text-slate-600">
            <span className="text-emerald-500 text-lg">&#10003;</span>
            <span>Verdien achievements en blijf gemotiveerd</span>
          </div>
        </div>
      </div>
      <button
        onClick={onNext}
        className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 px-10 rounded-2xl text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer"
      >
        Begin je reis
      </button>
    </div>
  );
}

function FormStep({ formData, onChange, onNext, onBack }) {
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    onChange({
      ...formData,
      [name]: type === 'number' ? parseFloat(value) || 0 : value,
    });
  };

  const isValid =
    formData.user_name.trim() !== '' &&
    formData.quit_date !== '' &&
    formData.cigarettes_per_day > 0 &&
    formData.price_per_pack > 0 &&
    formData.cigarettes_per_pack > 0;

  return (
    <div className="animate-fade-in px-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Vertel ons over jezelf</h2>
        <p className="text-slate-500">We gebruiken deze gegevens om je voortgang te berekenen</p>
      </div>
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg max-w-md mx-auto space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Jouw naam</label>
          <input
            type="text"
            name="user_name"
            value={formData.user_name}
            onChange={handleChange}
            placeholder="Hoe mogen we je noemen?"
            className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 outline-none transition-all text-slate-700 bg-white"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Stopdatum en -tijd
          </label>
          <input
            type="datetime-local"
            name="quit_date"
            value={formData.quit_date}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 outline-none transition-all text-slate-700 bg-white"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Sigaretten per dag
          </label>
          <input
            type="number"
            name="cigarettes_per_day"
            value={formData.cigarettes_per_day}
            onChange={handleChange}
            min="1"
            step="1"
            className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 outline-none transition-all text-slate-700 bg-white"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Prijs per pakje
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                &euro;
              </span>
              <input
                type="number"
                name="price_per_pack"
                value={formData.price_per_pack}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                className="w-full pl-8 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 outline-none transition-all text-slate-700 bg-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Sigaretten per pakje
            </label>
            <input
              type="number"
              name="cigarettes_per_pack"
              value={formData.cigarettes_per_pack}
              onChange={handleChange}
              min="1"
              step="1"
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 outline-none transition-all text-slate-700 bg-white"
            />
          </div>
        </div>
      </div>
      <div className="flex justify-center gap-4 mt-8">
        <button
          onClick={onBack}
          className="px-6 py-3 rounded-xl font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
        >
          Terug
        </button>
        <button
          onClick={onNext}
          disabled={!isValid}
          className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          Volgende
        </button>
      </div>
    </div>
  );
}

function ConfirmStep({ formData, onBack, onSubmit, saving }) {
  const quitDateFormatted = formData.quit_date
    ? new Date(formData.quit_date).toLocaleString('nl-NL', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  const dailyCost =
    formData.cigarettes_per_pack > 0
      ? ((formData.cigarettes_per_day / formData.cigarettes_per_pack) * formData.price_per_pack).toFixed(2)
      : '0.00';

  return (
    <div className="animate-fade-in px-4 text-center">
      <div className="mb-6">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
          <span className="text-4xl">&#127881;</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Klaar om te starten!</h2>
        <p className="text-slate-500">Controleer je gegevens en begin je rookvrije reis</p>
      </div>
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg max-w-md mx-auto mb-8">
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span className="text-slate-500 text-sm">Naam</span>
            <span className="font-semibold text-slate-800">{formData.user_name}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span className="text-slate-500 text-sm">Stopdatum</span>
            <span className="font-semibold text-slate-800">{quitDateFormatted}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span className="text-slate-500 text-sm">Sigaretten per dag</span>
            <span className="font-semibold text-slate-800">{formData.cigarettes_per_day}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span className="text-slate-500 text-sm">Prijs per pakje</span>
            <span className="font-semibold text-slate-800">&euro;{Number(formData.price_per_pack).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span className="text-slate-500 text-sm">Sigaretten per pakje</span>
            <span className="font-semibold text-slate-800">{formData.cigarettes_per_pack}</span>
          </div>
          <div className="bg-emerald-50 rounded-xl p-4 mt-2">
            <p className="text-emerald-700 text-sm">
              Je gaf ongeveer <span className="font-bold">&euro;{dailyCost}</span> per dag uit aan roken.
              Dat is <span className="font-bold">&euro;{(parseFloat(dailyCost) * 365).toFixed(0)}</span> per jaar!
            </p>
          </div>
        </div>
      </div>
      <div className="flex justify-center gap-4">
        <button
          onClick={onBack}
          disabled={saving}
          className="px-6 py-3 rounded-xl font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer disabled:opacity-50"
        >
          Terug
        </button>
        <button
          onClick={onSubmit}
          disabled={saving}
          className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300 text-white font-bold py-4 px-10 rounded-2xl text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          {saving ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Opslaan...
            </span>
          ) : (
            'Start!'
          )}
        </button>
      </div>
    </div>
  );
}

function formatDateTimeLocal(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function SetupWizard() {
  const { saveProfile } = useProfile();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const now = new Date();
  const [formData, setFormData] = useState({
    user_name: 'Gebruiker',
    quit_date: formatDateTimeLocal(now),
    cigarettes_per_day: 20,
    price_per_pack: 9.5,
    cigarettes_per_pack: 20,
  });

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await saveProfile({
        user_name: formData.user_name.trim(),
        quit_date: new Date(formData.quit_date).toISOString(),
        cigarettes_per_day: formData.cigarettes_per_day,
        price_per_pack: formData.price_per_pack,
        cigarettes_per_pack: formData.cigarettes_per_pack,
      });
    } catch (err) {
      console.error('Error saving profile:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <StepIndicator currentStep={step} />
        {step === 0 && <WelcomeStep onNext={() => setStep(1)} />}
        {step === 1 && (
          <FormStep
            formData={formData}
            onChange={setFormData}
            onNext={() => setStep(2)}
            onBack={() => setStep(0)}
          />
        )}
        {step === 2 && (
          <ConfirmStep
            formData={formData}
            onBack={() => setStep(1)}
            onSubmit={handleSubmit}
            saving={saving}
          />
        )}
      </div>
    </div>
  );
}
