import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Car, CalendarDays } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import { useAppContext } from '../context/AppContext';
import { Trip } from '../types';

const MONTH_NAMES_IT = [
  'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
  'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
];

const VehicleHistoryPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, getPerson, formatDate } = useAppContext();

  const vehicle = id ? state.vehicles.find(v => v.id === id) : null;

  if (!vehicle) {
    return (
      <div className="space-y-6">
        <Button variant="secondary" icon={<ArrowLeft size={18} />} onClick={() => navigate('/veicoli')}>
          Torna ai veicoli
        </Button>
        <Card>
          <div className="text-center py-10 text-gray-500">Veicolo non trovato.</div>
        </Card>
      </div>
    );
  }

  const person = getPerson(vehicle.personId);
  const vehicleTrips = state.trips
    .filter(t => t.vehicleId === vehicle.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const vehicleRates = state.vehicleRateHistory
    .filter(r => r.vehicleId === vehicle.id)
    .sort((a, b) => (b.year - a.year) || (b.month - a.month));

  const totalKm = vehicleTrips.reduce((sum, t) => sum + (t.isRoundTrip ? t.distance * 2 : t.distance), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <Button variant="secondary" icon={<ArrowLeft size={18} />} onClick={() => navigate('/veicoli')}>
          Torna ai veicoli
        </Button>
        <h1 className="text-2xl font-bold text-gray-800">Storico Veicolo</h1>
      </div>

      <Card>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center">
              <Car className="h-6 w-6 text-gray-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-medium text-gray-900">{vehicle.make} {vehicle.model}</h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  {vehicle.plate}
                </span>
                {!vehicle.isActive && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-600">
                    Non attiva
                  </span>
                )}
              </div>
              {person && (
                <button
                  onClick={() => navigate(`/persone/${person.id}`)}
                  className="text-sm text-teal-600 hover:text-teal-800 font-medium"
                >
                  Proprietario: {person.name} {person.surname}
                </button>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded px-2 py-1">
              {vehicleTrips.length} trasferte
            </span>
            <span className="text-xs font-bold text-gray-600 bg-gray-100 border border-gray-200 rounded px-2 py-1">
              {totalKm.toFixed(1)} km totali
            </span>
          </div>
        </div>
      </Card>

      <Card title="Trasferte con questo veicolo">
        {vehicleTrips.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Nessuna trasferta registrata con questo veicolo.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Data', 'Percorso', 'Km', 'Pedaggio', 'Vitto', 'Motivo'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {vehicleTrips.map((trip: Trip) => {
                  const dist = trip.isRoundTrip ? trip.distance * 2 : trip.distance;
                  const toll = trip.hasToll && trip.tollAmount
                    ? (trip.isRoundTrip ? trip.tollAmount * 2 : trip.tollAmount)
                    : 0;
                  const meal = trip.meals && trip.meals.length > 0
                    ? trip.meals.reduce((s, m) => s + m.amount, 0)
                    : (trip.hasMeal && trip.mealAmount ? trip.mealAmount : 0);
                  return (
                    <tr key={trip.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <CalendarDays size={13} className="text-gray-400" />
                          {formatDate(trip.date)}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {trip.origin} &rarr; {trip.destination}
                        {trip.isRoundTrip && <span className="ml-1 text-teal-600">(A/R)</span>}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{dist.toFixed(1)} km</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{toll > 0 ? `${toll.toFixed(2)} €` : '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{meal > 0 ? `${meal.toFixed(2)} €` : '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{trip.purpose || '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card title="Tariffe chilometriche registrate">
        {vehicleRates.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Nessuna tariffa mensile registrata per questo veicolo.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Mese', 'Tariffa (€/km)'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {vehicleRates.map(rate => (
                  <tr key={rate.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-700">{MONTH_NAMES_IT[rate.month]} {rate.year}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{rate.rate.toFixed(4)} €/km</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-xs text-gray-400">
          Nota: le tariffe dei mesi senza un valore dedicato usano la tariffa di fallback del veicolo. Le tariffe della
          vecchia macchina di un veicolo eliminato non sono più recuperabili.
        </p>
      </Card>
    </div>
  );
};

export default VehicleHistoryPage;
