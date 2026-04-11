import React, { useMemo, useState } from 'react';
import { Loader2, MapPin, Save } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../services/api';

const DEFAULT_ADDRESS = {
  label: 'Home',
  line1: '',
  line2: '',
  area: '',
  city: 'Pune',
  pincode: '',
  lat: '18.5679',
  lng: '73.9143',
  isDefault: true,
};

const AddressForm = ({
  initialValues,
  title = 'Add address',
  description = 'Save a delivery address inside the Quick-Zip service range.',
  onCreated,
  onCancel,
}) => {
  const [formData, setFormData] = useState(() => ({ ...DEFAULT_ADDRESS, ...initialValues }));
  const [saving, setSaving] = useState(false);

  const canSubmit = useMemo(
    () => formData.line1 && formData.area && formData.city && formData.lat && formData.lng,
    [formData]
  );

  const handleChange = (field) => (event) => {
    const value = field === 'isDefault' ? event.target.checked : event.target.value;
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) {
      toast.error('Please complete the required address fields.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        lat: Number(formData.lat),
        lng: Number(formData.lng),
      };
      const { data } = await api.post('/addresses', payload);
      toast.success('Address saved successfully.');
      onCreated?.(data);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save address.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-[1.75rem] border border-blinkit-border bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="rounded-2xl bg-blinkit-green/10 p-3 text-blinkit-green">
          <MapPin size={18} />
        </div>
        <div>
          <h3 className="text-base font-black tracking-tight text-blinkit-text">{title}</h3>
          <p className="text-xs font-medium text-gray-500">{description}</p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <input className="input-field" placeholder="Label" value={formData.label} onChange={handleChange('label')} />
        <input className="input-field" placeholder="Flat / House / Building" value={formData.line1} onChange={handleChange('line1')} />
        <input className="input-field md:col-span-2" placeholder="Landmark (optional)" value={formData.line2} onChange={handleChange('line2')} />
        <input className="input-field" placeholder="Area" value={formData.area} onChange={handleChange('area')} />
        <input className="input-field" placeholder="City" value={formData.city} onChange={handleChange('city')} />
        <input className="input-field" placeholder="Pincode" value={formData.pincode} onChange={handleChange('pincode')} />
        <input className="input-field" placeholder="Latitude" value={formData.lat} onChange={handleChange('lat')} />
        <input className="input-field" placeholder="Longitude" value={formData.lng} onChange={handleChange('lng')} />
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-gray-600">
        <input type="checkbox" checked={formData.isDefault} onChange={handleChange('isDefault')} />
        Set as default address
      </label>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={saving} className="btn-success min-w-40 !rounded-xl">
          {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
          Save address
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-xl border border-blinkit-border px-5 py-3 text-sm font-bold text-gray-500 transition hover:border-gray-300 hover:text-blinkit-text">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default AddressForm;
