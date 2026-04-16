import React, { useState, useEffect } from 'react';
import { CheckIcon, GlobeAltIcon, ChartBarIcon } from '@heroicons/react/24/outline';

interface Dialect {
  code: string;
  name: string;
  description: string;
  countries: string[];
  difficulty_level: string;
  speakers_count: string;
}

interface DialectProgress {
  dialect: string;
  dialect_display: string;
  level: string;
  completion: number;
  is_primary: boolean;
}

interface DialectPreferences {
  preferred_dialect: string;
  preferred_dialect_display: string;
  secondary_dialects: string[];
  dialect_exposure_level: string;
  dialect_exposure_display: string;
  progress_tracking: DialectProgress[];
}

interface DialectRecommendation {
  dialect: string;
  reason: string;
  priority: 'high' | 'medium' | 'low';
  business_relevance?: number;
  travel_usefulness?: number;
  academic_relevance?: number;
  cultural_exposure?: number;
}

const DialectSelector: React.FC = () => {
  const [dialects, setDialects] = useState<Dialect[]>([]);
  const [preferences, setPreferences] = useState<DialectPreferences | null>(null);
  const [recommendations, setRecommendations] = useState<DialectRecommendation[]>([]);
  const [selectedPrimaryDialect, setSelectedPrimaryDialect] = useState<string>('');
  const [selectedSecondaryDialects, setSelectedSecondaryDialects] = useState<string[]>([]);
  const [exposureLevel, setExposureLevel] = useState<string>('beginner');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'select' | 'progress' | 'recommendations'>('select');

  useEffect(() => {
    fetchDialectData();
  }, []);

  const fetchDialectData = async () => {
    try {
      setLoading(true);
      
      // Fetch available dialects
      const dialectsResponse = await fetch('/api/users/dialects/available/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
        },
      });
      const dialectsData = await dialectsResponse.json();
      setDialects(dialectsData.dialects);

      // Fetch user preferences
      const preferencesResponse = await fetch('/api/users/dialects/preferences/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
        },
      });
      
      if (preferencesResponse.ok) {
        const preferencesData = await preferencesResponse.json();
        setPreferences(preferencesData);
        setSelectedPrimaryDialect(preferencesData.preferred_dialect);
        setSelectedSecondaryDialects(preferencesData.secondary_dialects || []);
        setExposureLevel(preferencesData.dialect_exposure_level || 'beginner');
      }

      // Fetch recommendations
      const recommendationsResponse = await fetch('/api/users/dialects/recommendations/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
        },
      });
      
      if (recommendationsResponse.ok) {
        const recommendationsData = await recommendationsResponse.json();
        setRecommendations(recommendationsData.recommendations);
      }
      
    } catch (error) {
      console.error('Error fetching dialect data:', error);
    } finally {
      setLoading(false);
    }
  };

  const savePreferences = async () => {
    try {
      setSaving(true);
      
      const response = await fetch('/api/users/dialects/preferences/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: JSON.stringify({
          preferred_dialect: selectedPrimaryDialect,
          secondary_dialects: selectedSecondaryDialects,
          dialect_exposure_level: exposureLevel,
        }),
      });

      if (response.ok) {
        await fetchDialectData(); // Refresh data
        alert('Dialect preferences saved successfully!');
      } else {
        alert('Error saving preferences. Please try again.');
      }
    } catch (error) {
      console.error('Error saving preferences:', error);
      alert('Error saving preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const toggleSecondaryDialect = (dialectCode: string) => {
    setSelectedSecondaryDialects(prev => 
      prev.includes(dialectCode) 
        ? prev.filter(d => d !== dialectCode)
        : [...prev, dialectCode]
    );
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'text-primary-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'medium-hard': return 'text-orange-600 bg-orange-50';
      case 'hard': return 'text-red-600 bg-red-50';
      case 'very hard': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-primary-700 bg-green-100 border-green-200';
      case 'medium': return 'text-yellow-700 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-gray-700 bg-gray-100 border-gray-200';
      default: return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <GlobeAltIcon className="h-12 w-12 text-primary-600 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Choose Your Arabic Dialect</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Select which variety of Arabic you'd like to focus on. Each dialect has its own unique characteristics, 
          cultural context, and practical applications.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-gray-100 p-1 rounded-lg">
          {[
            { key: 'select', label: 'Select Dialects', icon: GlobeAltIcon },
            { key: 'progress', label: 'My Progress', icon: ChartBarIcon },
            { key: 'recommendations', label: 'Recommendations', icon: CheckIcon }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center px-4 py-2 rounded-md font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <tab.icon className="h-5 w-5 mr-2" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dialect Selection Tab */}
      {activeTab === 'select' && (
        <div className="space-y-8">
          {/* Primary Dialect Selection */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Primary Dialect</h2>
            <p className="text-gray-600 mb-6">Choose your main focus dialect for learning:</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dialects.map((dialect) => (
                <div
                  key={dialect.code}
                  onClick={() => setSelectedPrimaryDialect(dialect.code)}
                  className={`relative p-6 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedPrimaryDialect === dialect.code
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {selectedPrimaryDialect === dialect.code && (
                    <div className="absolute top-4 right-4">
                      <CheckIcon className="h-5 w-5 text-primary-600" />
                    </div>
                  )}
                  
                  <h3 className="font-bold text-lg text-gray-900 mb-2">{dialect.name}</h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-3">{dialect.description}</p>
                  
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Speakers:</span>
                      <span className="font-medium">{dialect.speakers_count}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Difficulty:</span>
                      <span className={`px-2 py-1 rounded ${getDifficultyColor(dialect.difficulty_level)}`}>
                        {dialect.difficulty_level}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Regions:</span>
                      <span className="text-right">{dialect.countries.slice(0, 2).join(', ')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Secondary Dialects */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Additional Dialects (Optional)</h2>
            <p className="text-gray-600 mb-6">Select additional dialects you're interested in exploring:</p>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {dialects.filter(d => d.code !== selectedPrimaryDialect).map((dialect) => (
                <button
                  key={dialect.code}
                  onClick={() => toggleSecondaryDialect(dialect.code)}
                  className={`p-4 rounded-lg border text-left transition-all ${
                    selectedSecondaryDialects.includes(dialect.code)
                      ? 'border-primary-300 bg-primary-50 text-primary-800'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{dialect.name.split(' (')[0]}</h4>
                    {selectedSecondaryDialects.includes(dialect.code) && (
                      <CheckIcon className="h-4 w-4 text-primary-600" />
                    )}
                  </div>
                  <p className="text-xs opacity-75">{dialect.countries[0]}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Exposure Level */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Experience Level</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { value: 'beginner', label: 'New to this dialect', desc: 'Starting from scratch' },
                { value: 'some_exposure', label: 'Some exposure', desc: 'Heard it before, basic understanding' },
                { value: 'intermediate', label: 'Comfortable understanding', desc: 'Can follow conversations' },
                { value: 'advanced', label: 'Near-native fluency', desc: 'Speak and understand well' }
              ].map((level) => (
                <button
                  key={level.value}
                  onClick={() => setExposureLevel(level.value)}
                  className={`p-4 rounded-lg border-2 text-center transition-all ${
                    exposureLevel === level.value
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <h4 className="font-medium text-gray-900 mb-1">{level.label}</h4>
                  <p className="text-sm text-gray-600">{level.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Save Button */}
          <div className="text-center">
            <button
              onClick={savePreferences}
              disabled={!selectedPrimaryDialect || saving}
              className="bg-primary-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {saving ? 'Saving...' : 'Save Dialect Preferences'}
            </button>
          </div>
        </div>
      )}

      {/* Progress Tab */}
      {activeTab === 'progress' && preferences && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Dialect Learning Progress</h2>
          
          {preferences.progress_tracking.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {preferences.progress_tracking.map((progress) => (
                <div
                  key={progress.dialect}
                  className={`p-6 rounded-lg border-2 ${
                    progress.is_primary ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg">{progress.dialect_display}</h3>
                    {progress.is_primary && (
                      <span className="bg-primary-600 text-white text-xs px-2 py-1 rounded-full">
                        Primary
                      </span>
                    )}
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Overall Progress</span>
                        <span>{Math.round(progress.completion)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full transition-all"
                          style={{ width: `${progress.completion}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-sm text-gray-600">Current Level: </span>
                      <span className="font-medium text-primary-700">{progress.level}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <GlobeAltIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No progress data yet. Start learning to see your progress!</p>
            </div>
          )}
        </div>
      )}

      {/* Recommendations Tab */}
      {activeTab === 'recommendations' && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Personalized Dialect Recommendations</h2>
          
          {recommendations.length > 0 ? (
            <div className="space-y-4">
              {recommendations.map((rec, index) => (
                <div
                  key={`${rec.dialect}-${index}`}
                  className={`p-6 rounded-lg border-2 ${getPriorityColor(rec.priority)}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg">
                        {dialects.find(d => d.code === rec.dialect)?.name || rec.dialect}
                      </h3>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(rec.priority)}`}>
                        {rec.priority} priority
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-gray-700 mb-4">{rec.reason}</p>
                  
                  <div className="flex flex-wrap gap-3">
                    {rec.business_relevance && (
                      <div className="flex items-center bg-blue-50 px-3 py-1 rounded-full text-sm">
                        <span className="text-blue-600">Business: {rec.business_relevance}%</span>
                      </div>
                    )}
                    {rec.travel_usefulness && (
                      <div className="flex items-center bg-purple-50 px-3 py-1 rounded-full text-sm">
                        <span className="text-purple-600">Travel: {rec.travel_usefulness}%</span>
                      </div>
                    )}
                    {rec.academic_relevance && (
                      <div className="flex items-center bg-indigo-50 px-3 py-1 rounded-full text-sm">
                        <span className="text-indigo-600">Academic: {rec.academic_relevance}%</span>
                      </div>
                    )}
                    {rec.cultural_exposure && (
                      <div className="flex items-center bg-orange-50 px-3 py-1 rounded-full text-sm">
                        <span className="text-orange-600">Cultural: {rec.cultural_exposure}%</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <CheckIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Complete your profile to get personalized recommendations!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DialectSelector;

