import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const PROVINCES = [
  ['AG', 'Agrigento'],
  ['AL', 'Alessandria'],
  ['AN', 'Ancona'],
  ['AO', 'Aosta'],
  ['AP', 'Ascoli Piceno'],
  ['AQ', "L'Aquila"],
  ['AR', 'Arezzo'],
  ['AT', 'Asti'],
  ['AV', 'Avellino'],
  ['BA', 'Bari'],
  ['BG', 'Bergamo'],
  ['BI', 'Biella'],
  ['BL', 'Belluno'],
  ['BN', 'Benevento'],
  ['BO', 'Bologna'],
  ['BR', 'Brindisi'],
  ['BS', 'Brescia'],
  ['BT', 'Barletta-Andria-Trani'],
  ['BZ', 'Bolzano'],
  ['CA', 'Cagliari'],
  ['CB', 'Campobasso'],
  ['CE', 'Caserta'],
  ['CH', 'Chieti'],
  ['CI', 'Carbonia-Iglesias'],
  ['CL', 'Caltanissetta'],
  ['CN', 'Cuneo'],
  ['CO', 'Como'],
  ['CR', 'Cremona'],
  ['CS', 'Cosenza'],
  ['CT', 'Catania'],
  ['CZ', 'Catanzaro'],
  ['EN', 'Enna'],
  ['FC', 'Forli-Cesena'],
  ['FE', 'Ferrara'],
  ['FG', 'Foggia'],
  ['FI', 'Firenze'],
  ['FM', 'Fermo'],
  ['FR', 'Frosinone'],
  ['GE', 'Genova'],
  ['GO', 'Gorizia'],
  ['GR', 'Grosseto'],
  ['IM', 'Imperia'],
  ['IS', 'Isernia'],
  ['KR', 'Crotone'],
  ['LC', 'Lecco'],
  ['LE', 'Lecce'],
  ['LI', 'Livorno'],
  ['LO', 'Lodi'],
  ['LT', 'Latina'],
  ['LU', 'Lucca'],
  ['MB', 'Monza e Brianza'],
  ['MC', 'Macerata'],
  ['MD', 'Medio Campidano'],
  ['ME', 'Messina'],
  ['MI', 'Milano'],
  ['MN', 'Mantova'],
  ['MO', 'Modena'],
  ['MS', 'Massa-Carrara'],
  ['MT', 'Matera'],
  ['NA', 'Napoli'],
  ['NE', 'Gallura Nord-Est Sardegna'],
  ['NO', 'Novara'],
  ['NU', 'Nuoro'],
  ['OG', 'Ogliastra'],
  ['OR', 'Oristano'],
  ['OT', 'Olbia-Tempio'],
  ['PA', 'Palermo'],
  ['PC', 'Piacenza'],
  ['PD', 'Padova'],
  ['PE', 'Pescara'],
  ['PG', 'Perugia'],
  ['PI', 'Pisa'],
  ['PN', 'Pordenone'],
  ['PO', 'Prato'],
  ['PR', 'Parma'],
  ['PT', 'Pistoia'],
  ['PU', 'Pesaro e Urbino'],
  ['PV', 'Pavia'],
  ['PZ', 'Potenza'],
  ['RA', 'Ravenna'],
  ['RC', 'Reggio Calabria'],
  ['RE', 'Reggio Emilia'],
  ['RG', 'Ragusa'],
  ['RI', 'Rieti'],
  ['RM', 'Roma'],
  ['RN', 'Rimini'],
  ['RO', 'Rovigo'],
  ['SA', 'Salerno'],
  ['SI', 'Siena'],
  ['SO', 'Sondrio'],
  ['SP', 'La Spezia'],
  ['SR', 'Siracusa'],
  ['SS', 'Sassari'],
  ['SU', 'Sulcis Iglesiente'],
  ['SV', 'Savona'],
  ['TA', 'Taranto'],
  ['TE', 'Teramo'],
  ['TN', 'Trento'],
  ['TO', 'Torino'],
  ['TP', 'Trapani'],
  ['TR', 'Terni'],
  ['TS', 'Trieste'],
  ['TV', 'Treviso'],
  ['UD', 'Udine'],
  ['VA', 'Varese'],
  ['VB', 'Verbano-Cusio-Ossola'],
  ['VC', 'Vercelli'],
  ['VE', 'Venezia'],
  ['VI', 'Vicenza'],
  ['VR', 'Verona'],
  ['VS', 'Medio Campidano'],
  ['VT', 'Viterbo'],
  ['VV', 'Vibo Valentia'],
].map(([code, name]) => ({ code, name, label: `${code} - ${name}` }));

const initialForm = {
  fullName: '',
  companyName: '',
  province: '',
  phoneType: '',
  phone: '',
  extension: '',
  email: '',
  website: '',
};

function App() {
  const [form, setForm] = useState(initialForm);
  const [provinceSearch, setProvinceSearch] = useState('');
  const [isProvinceOpen, setIsProvinceOpen] = useState(false);
  const [status, setStatus] = useState('idle');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [message, setMessage] = useState('');

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const updateProvinceSearch = (event) => {
    setProvinceSearch(event.target.value);
    setIsProvinceOpen(true);
    setForm((current) => ({ ...current, province: '' }));
  };

  const selectProvince = (province) => {
    setProvinceSearch(province.label);
    setForm((current) => ({ ...current, province: province.code }));
    setIsProvinceOpen(false);
  };

  const updatePhoneType = (event) => {
    const phoneType = event.target.value;
    setForm((current) => ({
      ...current,
      phoneType,
      extension: phoneType === 'mobile' ? '' : current.extension,
    }));
  };

  const normalizedSearch = provinceSearch.trim().toLowerCase();
  const filteredProvinces = PROVINCES.filter(
    (province) =>
      province.code.toLowerCase().includes(normalizedSearch) ||
      province.name.toLowerCase().includes(normalizedSearch),
  ).slice(0, 12);

  const submitForm = async (event) => {
    event.preventDefault();
    setStatus('loading');
    setMessage('');

    if (!form.province) {
      setStatus('error');
      setMessage('Seleziona una provincia dalla lista.');
      return;
    }

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || 'Invio non riuscito. Riprova tra poco.');
      }

      setForm(initialForm);
      setProvinceSearch('');
      setStatus('success');
      setIsSubmitted(true);
      setMessage('');
    } catch (error) {
      setStatus('error');
      setMessage(error.message);
    }
  };

  return (
    <main className="page-shell">
      <div className="background-grid" aria-hidden="true" />
      <section className="form-panel" aria-labelledby="form-title">
        <div className={`panel-header ${isSubmitted ? 'is-centered' : ''}`}>
          <img className="brand-logo" src="/promos-italia-logo.png" alt="Promos Italia" />
          {isSubmitted ? (
            <div className="thank-you" role="status" aria-live="polite">
              <div className="success-mark" aria-hidden="true">
                ✓
              </div>
              <p className="eyebrow">Richiesta inviata</p>
              <h1 id="form-title">Grazie per averci contattato</h1>
              <p className="panel-copy">
                Abbiamo ricevuto i tuoi dati. Ti ricontatteremo al piu presto
                all'indirizzo email o al numero di telefono che hai indicato.
              </p>
            </div>
          ) : (
            <>
              <p className="eyebrow">QR lead form</p>
              <h1 id="form-title">Lascia i tuoi dati</h1>
              <p className="panel-copy">
                Inserisci i tuoi dati per essere ricontattato per telefono o per email.
              </p>
            </>
          )}
        </div>

        {!isSubmitted && (
          <form className="lead-form" onSubmit={submitForm}>
            <label className="field">
              <span>Nome e cognome</span>
              <input
                autoComplete="name"
                name="fullName"
                onChange={updateField}
                required
                type="text"
                value={form.fullName}
              />
            </label>

          <label className="field">
            <span>Ragione sociale</span>
            <input
              autoComplete="organization"
              name="companyName"
              onChange={updateField}
              required
              type="text"
              value={form.companyName}
            />
          </label>

          <label className="field province-field">
            <span>Provincia azienda</span>
            <input
              autoComplete="address-level2"
              aria-autocomplete="list"
              aria-expanded={isProvinceOpen}
              aria-controls="province-options"
              onBlur={() => window.setTimeout(() => setIsProvinceOpen(false), 140)}
              onChange={updateProvinceSearch}
              onFocus={() => setIsProvinceOpen(true)}
              placeholder="Scrivi provincia o sigla"
              required
              type="text"
              value={provinceSearch}
            />
            <input name="province" required type="hidden" value={form.province} />
            {isProvinceOpen && (
              <div className="province-options" id="province-options" role="listbox">
                {filteredProvinces.length > 0 ? (
                  filteredProvinces.map((province) => (
                    <button
                      className="province-option"
                      key={province.code}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => selectProvince(province)}
                      role="option"
                      type="button"
                    >
                      <strong>{province.code}</strong>
                      <span>{province.name}</span>
                    </button>
                  ))
                ) : (
                  <p className="province-empty">Nessuna provincia trovata.</p>
                )}
              </div>
            )}
          </label>

          <fieldset className="phone-type">
            <legend>Tipo telefono</legend>
            <label>
              <input
                checked={form.phoneType === 'mobile'}
                name="phoneType"
                onChange={updatePhoneType}
                required
                type="radio"
                value="mobile"
              />
              <span>Cellulare</span>
            </label>
            <label>
              <input
                checked={form.phoneType === 'landline'}
                name="phoneType"
                onChange={updatePhoneType}
                required
                type="radio"
                value="landline"
              />
              <span>Telefono fisso</span>
            </label>
          </fieldset>

          <div className={form.phoneType === 'landline' ? 'phone-grid' : 'phone-grid single'}>
            <label className="field">
              <span>Numero di telefono</span>
              <input
                autoComplete="tel"
                inputMode="tel"
                name="phone"
                onChange={updateField}
                required
                type="tel"
                value={form.phone}
              />
            </label>

            {form.phoneType === 'landline' && (
              <label className="field">
                <span>Interno</span>
                <input
                  inputMode="numeric"
                  maxLength="8"
                  name="extension"
                  onChange={updateField}
                  placeholder="Opzionale"
                  type="text"
                  value={form.extension}
                />
              </label>
            )}
          </div>

          <label className="field">
            <span>Email</span>
            <input
              autoComplete="email"
              inputMode="email"
              name="email"
              onChange={updateField}
              required
              type="email"
              value={form.email}
            />
          </label>

          <label className="honeypot" aria-hidden="true">
            <span>Sito web</span>
            <input
              autoComplete="off"
              name="website"
              onChange={updateField}
              tabIndex="-1"
              type="text"
              value={form.website}
            />
          </label>

          <label className="privacy-row">
            <input required type="checkbox" />
            <span>Autorizzo il trattamento dei dati per essere ricontattato.</span>
          </label>

          <button disabled={status === 'loading'} type="submit">
            {status === 'loading' ? 'Invio in corso...' : 'Invia dati'}
          </button>

          {message && (
            <p className={`form-message ${status === 'error' ? 'is-error' : 'is-success'}`}>
              {message}
            </p>
          )}
          </form>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
