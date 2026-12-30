import React, { useState } from 'react';
import { Phone, MessageSquare, MapPin, ArrowRight } from 'lucide-react';
import { Course, InquiryFormData, Language } from '../types/institute';
import { COURSES, INSTITUTE_INFO, FEE_PACKAGES } from '../data/instituteData';

interface InquiryFormProps {
  lang: Language;
  preselectedCourse: Course | null;
  onSubmitSuccess: (data: InquiryFormData, tokenNumber: string) => void;
}

export const InquiryForm: React.FC<InquiryFormProps> = ({
  lang,
  preselectedCourse,
  onSubmitSuccess,
}) => {
  const isBn = lang === 'bn';

  const [formData, setFormData] = useState<InquiryFormData>({
    fullName: '',
    phoneNumber: '',
    selectedCourseId: preselectedCourse ? preselectedCourse.id : (COURSES[0]?.id || ''),
    address: '',
    education: '',
    batchPreference: 'regular',
    notes: '',
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  React.useEffect(() => {
    if (preselectedCourse) {
      setFormData((prev) => ({ ...prev, selectedCourseId: preselectedCourse.id }));
    }
  }, [preselectedCourse]);

  const validate = () => {
    const errors: { [key: string]: string } = {};
    if (!formData.fullName.trim()) {
      errors.fullName = isBn ? 'আপনার নাম লিখুন' : 'Enter your name';
    }
    if (!formData.phoneNumber.trim() || formData.phoneNumber.trim().length < 10) {
      errors.phoneNumber = isBn ? 'সঠিক মোবাইল নম্বর লিখুন' : 'Enter a valid phone number';
    }
    if (!formData.selectedCourseId) {
      errors.selectedCourseId = isBn ? 'কোর্স নির্বাচন করুন' : 'Choose a course';
    }
    return errors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});

    const selectedCourseObj = COURSES.find((c) => c.id === formData.selectedCourseId);
    const selectedPkg = FEE_PACKAGES.find((p) => p.id === formData.selectedCourseId);
    const token = `AZ-${Math.floor(100000 + Math.random() * 900000)}`;

    const courseTitle = selectedPkg
      ? (isBn ? selectedPkg.titleBn : selectedPkg.titleEn)
      : selectedCourseObj
        ? (isBn ? selectedCourseObj.titleBn : selectedCourseObj.titleEn)
        : 'General Technical Training';

    const whatsappMessage = isBn
      ? `আসসালামু আলাইকুম। ভর্তির আবেদন:\n• নাম: ${formData.fullName}\n• মোবাইল: ${formData.phoneNumber}\n• কোর্স: ${courseTitle}\n• ঠিকানা: ${formData.address || 'বাংলাদেশ'}\n• টোকেন: ${token}`
      : `Hello Al-Zahid Technical Training Center,\nCourse Enquiry:\n• Name: ${formData.fullName}\n• Phone: ${formData.phoneNumber}\n• Course: ${courseTitle}\n• Address: ${formData.address || 'Ashuganj'}\n• Ref: ${token}`;

    window.open(
      `https://wa.me/${INSTITUTE_INFO.whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`,
      '_blank'
    );

    onSubmitSuccess(formData, token);
  };

  return (
    <section id="contact" className="py-12 sm:py-20 bg-[#F8F7F4] overflow-hidden w-full">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Minimal Contact Info */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F243E] tracking-tight font-condensed">
                {isBn ? 'ভর্তি ও যোগাযোগ' : 'Admissions & Contact'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                {isBn
                  ? 'ফরমটি পূরণ করলে হোয়াটসঅ্যাপে আপনার তথ্য প্রস্তুত হবে। সরাসরি কল করেও জানতে পারেন।'
                  : 'Submit the form to prepare a WhatsApp message, or reach us directly.'}
              </p>
            </div>

            <div className="divide-y divide-slate-200/90 border-t border-b border-slate-200/90 text-sm">
              <a
                href={`tel:${INSTITUTE_INFO.phoneCall}`}
                className="py-3.5 flex items-center gap-3 text-slate-800 hover:text-[#B45309] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#E59E24] shrink-0" />
                <span className="font-mono font-medium">{INSTITUTE_INFO.phoneDisplay}</span>
              </a>

              <a
                href={`https://wa.me/${INSTITUTE_INFO.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3.5 flex items-center gap-3 text-slate-800 hover:text-emerald-700 transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{isBn ? 'হোয়াটসঅ্যাপে চ্যাট' : 'Chat on WhatsApp'}</span>
              </a>

              <div className="py-3.5 flex items-start gap-3 text-slate-600 text-xs sm:text-sm">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-slate-800 font-medium">
                    {isBn ? INSTITUTE_INFO.addressBn : INSTITUTE_INFO.addressEn}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isBn ? INSTITUTE_INFO.operatingHoursBn : INSTITUTE_INFO.operatingHoursEn}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Clean Minimal Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-8 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    {isBn ? 'নাম' : 'Full Name'}
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder={isBn ? 'আপনার নাম' : 'Your name'}
                    className={`w-full px-3.5 py-2.5 rounded-md border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F243E] transition-colors ${
                      formErrors.fullName ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.fullName && (
                    <span className="text-xs text-red-600 mt-1 block">{formErrors.fullName}</span>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    {isBn ? 'মোবাইল নম্বর' : 'Phone Number'}
                  </label>
                  <input
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    placeholder="01XXXXXXXXX"
                    className={`w-full px-3.5 py-2.5 rounded-md border text-sm text-slate-900 placeholder:text-slate-400 font-mono focus:outline-none focus:border-[#0F243E] transition-colors ${
                      formErrors.phoneNumber ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.phoneNumber && (
                    <span className="text-xs text-red-600 mt-1 block">{formErrors.phoneNumber}</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {isBn ? 'কোর্স বা প্যাকেজ' : 'Course or Package'}
                </label>
                <select
                  value={formData.selectedCourseId}
                  onChange={(e) => setFormData({ ...formData, selectedCourseId: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0F243E] transition-colors cursor-pointer"
                >
                  <option value="">{isBn ? 'নির্বাচন করুন' : 'Select one'}</option>
                  <optgroup label={isBn ? 'ফি প্যাকেজ' : 'Fee Packages'}>
                    {FEE_PACKAGES.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {isBn ? `${pkg.titleBn} — ${pkg.feeDisplayBn}` : `${pkg.titleEn} — ${pkg.feeDisplayEn}`}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label={isBn ? 'ট্রেড কোর্সসমূহ' : 'Trade Courses'}>
                    {COURSES.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.number}. {isBn ? course.titleBn : course.titleEn}
                      </option>
                    ))}
                  </optgroup>
                </select>
                {formErrors.selectedCourseId && (
                  <span className="text-xs text-red-600 mt-1 block">{formErrors.selectedCourseId}</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {isBn ? 'ঠিকানা (ঐচ্ছিক)' : 'Address (Optional)'}
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder={isBn ? 'এলাকা / উপজেলা' : 'Area or district'}
                  className="w-full px-3.5 py-2.5 rounded-md border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F243E] transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-5 bg-[#0F243E] hover:bg-[#163459] text-white font-semibold text-sm rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{isBn ? 'হোয়াটসঅ্যাপে পাঠান' : 'Continue to WhatsApp'}</span>
                <ArrowRight className="w-4 h-4 text-[#E59E24]" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
