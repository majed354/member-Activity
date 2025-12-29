// ===============================================
// نظام النشاط العلمي - قسم القراءات
// ===============================================

const { useState, useEffect, useRef } = React;

// ===============================================
// البيانات الثابتة
// ===============================================

const SPECIALIZATIONS = {
  PHD: [
    { id: 'qiraat', name: 'القراءات' },
    { id: 'quran_studies', name: 'الدراسات القرآنية' }
  ],
  MASTERS: [
    { id: 'qiraat', name: 'القراءات' },
    { id: 'quran_studies', name: 'الدراسات القرآنية' }
  ]
};

const THESIS_STATUS = [
  { id: 'ongoing', name: 'جارية', color: 'warning' },
  { id: 'completed', name: 'منجزة', color: 'success' }
];

const CITATION_RANGES = [
  { id: 'less_10', name: 'أقل من 10', min: 0, max: 10 },
  { id: '11_20', name: '11 - 20', min: 11, max: 20 },
  { id: '21_50', name: '21 - 50', min: 21, max: 50 },
  { id: '51_100', name: '51 - 100', min: 51, max: 100 },
  { id: '101_200', name: '101 - 200', min: 101, max: 200 },
  { id: '201_500', name: '201 - 500', min: 201, max: 500 },
  { id: 'more_500', name: 'أكثر من 500', min: 501, max: 9999 }
];

const PARTICIPATION_TYPES = [
  { id: 'attendance', name: 'حضور' },
  { id: 'paper', name: 'مشاركة بورقة' }
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 10 }, (_, i) => CURRENT_YEAR - i);

// ===============================================
// المكون الرئيسي
// ===============================================

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedYear, setSelectedYear] = useState('all');
  const [data, setData] = useState({
    members: {},
    theses: {},
    researches: {},
    conferences: {},
    workshops: {}
  });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // تحميل البيانات من Firebase
  useEffect(() => {
    const refs = {
      members: database.ref('members'),
      theses: database.ref('theses'),
      researches: database.ref('researches'),
      conferences: database.ref('conferences'),
      workshops: database.ref('workshops')
    };

    const unsubscribes = Object.entries(refs).map(([key, ref]) => {
      return ref.on('value', (snapshot) => {
        setData(prev => ({
          ...prev,
          [key]: snapshot.val() || {}
        }));
        setLoading(false);
      });
    });

    return () => {
      Object.values(refs).forEach((ref, i) => ref.off('value', unsubscribes[i]));
    };
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const filterByYear = (items) => {
    if (selectedYear === 'all') return items;
    return Object.fromEntries(
      Object.entries(items).filter(([_, item]) => {
        const itemYear = item.year || new Date(item.date || item.completionDate || '').getFullYear();
        return itemYear === parseInt(selectedYear);
      })
    );
  };

  const tabs = [
    { id: 'dashboard', name: 'لوحة المعلومات', icon: '📊' },
    { id: 'members', name: 'الأعضاء', icon: '👥' },
    { id: 'theses', name: 'الرسائل العلمية', icon: '📜' },
    { id: 'researches', name: 'البحوث', icon: '📚' },
    { id: 'conferences', name: 'المؤتمرات', icon: '🎤' },
    { id: 'workshops', name: 'الندوات والورش', icon: '🎓' }
  ];

  return (
    <div className="app-container">
      {/* الهيدر */}
      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo-icon">📖</div>
            <div className="logo-text">
              <h1>النشاط العلمي</h1>
              <p>قسم القراءات - كلية القرآن الكريم</p>
            </div>
          </div>
          <div className="header-controls">
            <div className="year-filter">
              <label>السنة:</label>
              <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
                <option value="all">جميع السنوات</option>
                {YEARS.map(year => (
                  <option key={year} value={year}>{year} هـ</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* التنقل */}
      <nav className="nav-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="nav-tab-icon">{tab.icon}</span>
            <span>{tab.name}</span>
            {tab.id !== 'dashboard' && tab.id !== 'members' && (
              <span className="nav-tab-badge">
                {Object.keys(filterByYear(data[tab.id] || {})).length}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* المحتوى */}
      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : (
        <>
          {activeTab === 'dashboard' && (
            <Dashboard 
              data={data} 
              selectedYear={selectedYear}
              filterByYear={filterByYear}
            />
          )}
          {activeTab === 'members' && (
            <MembersPage 
              members={data.members}
              allData={data}
              showToast={showToast}
            />
          )}
          {activeTab === 'theses' && (
            <ThesesPage 
              theses={filterByYear(data.theses)}
              members={data.members}
              showToast={showToast}
            />
          )}
          {activeTab === 'researches' && (
            <ResearchesPage 
              researches={filterByYear(data.researches)}
              members={data.members}
              showToast={showToast}
            />
          )}
          {activeTab === 'conferences' && (
            <ConferencesPage 
              conferences={filterByYear(data.conferences)}
              members={data.members}
              showToast={showToast}
            />
          )}
          {activeTab === 'workshops' && (
            <WorkshopsPage 
              workshops={filterByYear(data.workshops)}
              members={data.members}
              showToast={showToast}
            />
          )}
        </>
      )}

      {/* الإشعارات */}
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}

// ===============================================
// لوحة المعلومات
// ===============================================

function Dashboard({ data, selectedYear, filterByYear }) {
  const chartRef1 = useRef(null);
  const chartRef2 = useRef(null);
  const chart1Instance = useRef(null);
  const chart2Instance = useRef(null);

  const filteredData = {
    theses: filterByYear(data.theses),
    researches: filterByYear(data.researches),
    conferences: filterByYear(data.conferences),
    workshops: filterByYear(data.workshops)
  };

  // حساب الإحصائيات
  const stats = {
    totalResearches: Object.keys(filteredData.researches).length,
    totalTheses: Object.keys(filteredData.theses).length,
    completedTheses: Object.values(filteredData.theses).filter(t => t.status === 'completed').length,
    ongoingTheses: Object.values(filteredData.theses).filter(t => t.status === 'ongoing').length,
    totalConferences: Object.keys(filteredData.conferences).length,
    totalWorkshops: Object.keys(filteredData.workshops).length,
    totalMembers: Object.keys(data.members).length,
    activeMembers: new Set([
      ...Object.values(filteredData.researches).map(r => r.memberId),
      ...Object.values(filteredData.theses).map(t => t.supervisorId),
      ...Object.values(filteredData.conferences).map(c => c.memberId),
      ...Object.values(filteredData.workshops).map(w => w.memberId)
    ]).size,
    totalCitations: Object.values(filteredData.researches).reduce((sum, r) => {
      const range = CITATION_RANGES.find(c => c.id === r.citationRange);
      return sum + (range ? (range.min + range.max) / 2 : 0);
    }, 0)
  };

  // حساب المتصدرين
  const calculateLeaderboard = () => {
    const memberScores = {};
    
    Object.entries(data.members).forEach(([id, member]) => {
      memberScores[id] = {
        id,
        name: member.name,
        researches: 0,
        theses: 0,
        conferences: 0,
        workshops: 0,
        totalScore: 0
      };
    });

    Object.values(filteredData.researches).forEach(r => {
      if (memberScores[r.memberId]) {
        memberScores[r.memberId].researches++;
        memberScores[r.memberId].totalScore += 10;
      }
    });

    Object.values(filteredData.theses).forEach(t => {
      if (memberScores[t.supervisorId]) {
        memberScores[t.supervisorId].theses++;
        memberScores[t.supervisorId].totalScore += (t.status === 'completed' ? 15 : 8);
      }
    });

    Object.values(filteredData.conferences).forEach(c => {
      if (memberScores[c.memberId]) {
        memberScores[c.memberId].conferences++;
        memberScores[c.memberId].totalScore += (c.participationType === 'paper' ? 8 : 3);
      }
    });

    Object.values(filteredData.workshops).forEach(w => {
      if (memberScores[w.memberId]) {
        memberScores[w.memberId].workshops++;
        memberScores[w.memberId].totalScore += (w.participationType === 'paper' ? 5 : 2);
      }
    });

    return Object.values(memberScores)
      .filter(m => m.totalScore > 0)
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, 10);
  };

  // أحدث الفعاليات
  const getRecentActivities = () => {
    const activities = [];

    Object.entries(filteredData.researches).forEach(([id, r]) => {
      activities.push({
        type: 'research',
        title: r.title,
        memberName: data.members[r.memberId]?.name || 'غير معروف',
        date: r.date || r.year,
        icon: '📚'
      });
    });

    Object.entries(filteredData.theses).forEach(([id, t]) => {
      activities.push({
        type: 'thesis',
        title: t.title,
        memberName: data.members[t.supervisorId]?.name || 'غير معروف',
        date: t.completionDate || t.year,
        status: t.status,
        icon: '📜'
      });
    });

    Object.entries(filteredData.conferences).forEach(([id, c]) => {
      activities.push({
        type: 'conference',
        title: c.name,
        memberName: data.members[c.memberId]?.name || 'غير معروف',
        date: c.date,
        participationType: c.participationType,
        icon: '🎤'
      });
    });

    Object.entries(filteredData.workshops).forEach(([id, w]) => {
      activities.push({
        type: 'workshop',
        title: w.name,
        memberName: data.members[w.memberId]?.name || 'غير معروف',
        date: w.date,
        participationType: w.participationType,
        icon: '🎓'
      });
    });

    return activities
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .slice(0, 10);
  };

  const leaderboard = calculateLeaderboard();
  const recentActivities = getRecentActivities();

  // الرسوم البيانية
  useEffect(() => {
    if (chartRef1.current) {
      if (chart1Instance.current) {
        chart1Instance.current.destroy();
      }

      const ctx = chartRef1.current.getContext('2d');
      chart1Instance.current = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['البحوث', 'الرسائل المنجزة', 'الرسائل الجارية', 'المؤتمرات', 'الورش'],
          datasets: [{
            data: [
              stats.totalResearches,
              stats.completedTheses,
              stats.ongoingTheses,
              stats.totalConferences,
              stats.totalWorkshops
            ],
            backgroundColor: [
              '#3b82f6',
              '#22c55e',
              '#f59e0b',
              '#8b5cf6',
              '#ec4899'
            ],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: '#fff',
                font: { family: 'Tajawal', size: 12 },
                padding: 15
              }
            }
          }
        }
      });
    }

    if (chartRef2.current) {
      if (chart2Instance.current) {
        chart2Instance.current.destroy();
      }

      // حساب البيانات حسب السنوات
      const yearlyData = {};
      YEARS.slice(0, 5).reverse().forEach(year => {
        yearlyData[year] = { researches: 0, theses: 0, conferences: 0, workshops: 0 };
      });

      Object.values(data.researches).forEach(r => {
        const year = r.year || new Date(r.date).getFullYear();
        if (yearlyData[year]) yearlyData[year].researches++;
      });

      Object.values(data.theses).forEach(t => {
        const year = t.year || new Date(t.completionDate || '').getFullYear();
        if (yearlyData[year]) yearlyData[year].theses++;
      });

      Object.values(data.conferences).forEach(c => {
        const year = new Date(c.date).getFullYear();
        if (yearlyData[year]) yearlyData[year].conferences++;
      });

      Object.values(data.workshops).forEach(w => {
        const year = new Date(w.date).getFullYear();
        if (yearlyData[year]) yearlyData[year].workshops++;
      });

      const ctx = chartRef2.current.getContext('2d');
      chart2Instance.current = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: Object.keys(yearlyData),
          datasets: [
            {
              label: 'البحوث',
              data: Object.values(yearlyData).map(d => d.researches),
              backgroundColor: '#3b82f6'
            },
            {
              label: 'الرسائل',
              data: Object.values(yearlyData).map(d => d.theses),
              backgroundColor: '#22c55e'
            },
            {
              label: 'المؤتمرات',
              data: Object.values(yearlyData).map(d => d.conferences),
              backgroundColor: '#8b5cf6'
            },
            {
              label: 'الورش',
              data: Object.values(yearlyData).map(d => d.workshops),
              backgroundColor: '#ec4899'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: '#fff',
                font: { family: 'Tajawal', size: 12 },
                padding: 15
              }
            }
          },
          scales: {
            x: {
              ticks: { color: '#999' },
              grid: { color: 'rgba(255,255,255,0.05)' }
            },
            y: {
              ticks: { color: '#999' },
              grid: { color: 'rgba(255,255,255,0.05)' }
            }
          }
        }
      });
    }

    return () => {
      if (chart1Instance.current) chart1Instance.current.destroy();
      if (chart2Instance.current) chart2Instance.current.destroy();
    };
  }, [data, selectedYear]);

  return (
    <div className="dashboard">
      {/* الإحصائيات */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon research">📚</div>
          </div>
          <div className="stat-value">{stats.totalResearches}</div>
          <div className="stat-label">البحوث المنشورة</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon thesis">📜</div>
          </div>
          <div className="stat-value">{stats.completedTheses}</div>
          <div className="stat-label">رسائل منجزة</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon conference">🎤</div>
          </div>
          <div className="stat-value">{stats.totalConferences}</div>
          <div className="stat-label">المؤتمرات</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon workshop">🎓</div>
          </div>
          <div className="stat-value">{stats.totalWorkshops}</div>
          <div className="stat-label">الندوات والورش</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon members">👥</div>
          </div>
          <div className="stat-value">{stats.activeMembers}/{stats.totalMembers}</div>
          <div className="stat-label">الأعضاء النشطون</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon citations">📈</div>
          </div>
          <div className="stat-value">{Math.round(stats.totalCitations)}</div>
          <div className="stat-label">الاقتباسات المتوقعة</div>
        </div>
      </div>

      {/* لوحة المتصدرين وأحدث الفعاليات */}
      <div className="dashboard-grid">
        {/* المتصدرين */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <span className="panel-title-icon">🏆</span>
              المتصدرون
            </h3>
          </div>
          <div className="panel-body">
            {leaderboard.length === 0 ? (
              <div className="empty-state">
                <p>لا توجد بيانات كافية</p>
              </div>
            ) : (
              leaderboard.map((member, index) => (
                <div key={member.id} className="leaderboard-item">
                  <div className={`rank-badge ${index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : 'normal'}`}>
                    {index + 1}
                  </div>
                  <div className="member-info">
                    <div className="member-name">{member.name}</div>
                    <div className="member-stats">
                      <span>📚 {member.researches}</span>
                      <span>📜 {member.theses}</span>
                      <span>🎤 {member.conferences}</span>
                      <span>🎓 {member.workshops}</span>
                    </div>
                  </div>
                  <div className="member-score">{member.totalScore}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* أحدث الفعاليات */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <span className="panel-title-icon">🔔</span>
              أحدث الفعاليات
            </h3>
          </div>
          <div className="panel-body">
            {recentActivities.length === 0 ? (
              <div className="empty-state">
                <p>لا توجد فعاليات مسجلة</p>
              </div>
            ) : (
              recentActivities.map((activity, index) => (
                <div key={index} className="activity-item">
                  <div className={`activity-icon ${activity.type}`}>
                    {activity.icon}
                  </div>
                  <div className="activity-content">
                    <div className="activity-title">{activity.title}</div>
                    <div className="activity-meta">
                      <span>👤 {activity.memberName}</span>
                      {activity.status && (
                        <span className={`badge badge-${activity.status === 'completed' ? 'success' : 'warning'}`}>
                          {activity.status === 'completed' ? 'منجزة' : 'جارية'}
                        </span>
                      )}
                      {activity.participationType && (
                        <span className="badge badge-info">
                          {activity.participationType === 'paper' ? 'مشاركة بورقة' : 'حضور'}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="activity-date">{activity.date || 'غير محدد'}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* الرسوم البيانية */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">توزيع النشاط العلمي</h3>
          </div>
          <div className="chart-container">
            <canvas ref={chartRef1}></canvas>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">النشاط حسب السنوات</h3>
          </div>
          <div className="chart-container">
            <canvas ref={chartRef2}></canvas>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===============================================
// صفحة الأعضاء
// ===============================================

function MembersPage({ members, allData, showToast }) {
  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const calculateMemberStats = (memberId) => {
    return {
      researches: Object.values(allData.researches).filter(r => r.memberId === memberId).length,
      theses: Object.values(allData.theses).filter(t => t.supervisorId === memberId).length,
      conferences: Object.values(allData.conferences).filter(c => c.memberId === memberId).length,
      workshops: Object.values(allData.workshops).filter(w => w.memberId === memberId).length
    };
  };

  const filteredMembers = Object.entries(members).filter(([_, member]) =>
    member.name.includes(searchTerm)
  );

  const handleSave = (memberData) => {
    const memberId = editingMember?.id || database.ref('members').push().key;
    database.ref(`members/${memberId}`).set(memberData)
      .then(() => {
        showToast(editingMember ? 'تم تحديث بيانات العضو' : 'تم إضافة العضو بنجاح');
        setShowModal(false);
        setEditingMember(null);
      })
      .catch(() => showToast('حدث خطأ', 'error'));
  };

  const handleDelete = (memberId) => {
    if (confirm('هل أنت متأكد من حذف هذا العضو؟')) {
      database.ref(`members/${memberId}`).remove()
        .then(() => showToast('تم حذف العضو'))
        .catch(() => showToast('حدث خطأ', 'error'));
    }
  };

  return (
    <div className="content-page">
      <div className="page-header">
        <h2 className="page-title">
          <span>👥</span>
          أعضاء هيئة التدريس
        </h2>
        <div className="page-actions">
          <input
            type="text"
            className="search-input"
            placeholder="🔍 بحث عن عضو..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <span>➕</span>
            إضافة عضو
          </button>
        </div>
      </div>

      <div className="members-grid">
        {filteredMembers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <p className="empty-state-text">لا يوجد أعضاء مسجلين</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              إضافة أول عضو
            </button>
          </div>
        ) : (
          filteredMembers.map(([id, member]) => {
            const stats = calculateMemberStats(id);
            return (
              <div key={id} className="member-card">
                <div className="member-card-header">
                  <div className="member-avatar">
                    {member.name.charAt(0)}
                  </div>
                  <div className="member-card-info">
                    <h3>{member.name}</h3>
                    <p>{member.rank || 'عضو هيئة تدريس'}</p>
                  </div>
                </div>
                <div className="member-card-stats">
                  <div className="member-stat-item">
                    <div className="member-stat-value">{stats.researches}</div>
                    <div className="member-stat-label">بحث</div>
                  </div>
                  <div className="member-stat-item">
                    <div className="member-stat-value">{stats.theses}</div>
                    <div className="member-stat-label">رسالة</div>
                  </div>
                  <div className="member-stat-item">
                    <div className="member-stat-value">{stats.conferences + stats.workshops}</div>
                    <div className="member-stat-label">فعالية</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '15px' }}>
                  <button 
                    className="btn btn-secondary btn-sm" 
                    style={{ flex: 1 }}
                    onClick={() => { setEditingMember({ id, ...member }); setShowModal(true); }}
                  >
                    ✏️ تعديل
                  </button>
                  <button 
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showModal && (
        <MemberModal
          member={editingMember}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditingMember(null); }}
        />
      )}
    </div>
  );
}

function MemberModal({ member, onSave, onClose }) {
  const [formData, setFormData] = useState({
    name: member?.name || '',
    rank: member?.rank || '',
    email: member?.email || '',
    specialization: member?.specialization || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('يرجى إدخال اسم العضو');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{member ? 'تعديل بيانات العضو' : 'إضافة عضو جديد'}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">اسم العضو *</label>
              <input
                type="text"
                className="form-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">الرتبة العلمية</label>
              <select
                className="form-select"
                value={formData.rank}
                onChange={(e) => setFormData({ ...formData, rank: e.target.value })}
              >
                <option value="">اختر الرتبة</option>
                <option value="أستاذ">أستاذ</option>
                <option value="أستاذ مشارك">أستاذ مشارك</option>
                <option value="أستاذ مساعد">أستاذ مساعد</option>
                <option value="محاضر">محاضر</option>
                <option value="معيد">معيد</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">التخصص</label>
              <select
                className="form-select"
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
              >
                <option value="">اختر التخصص</option>
                <option value="القراءات">القراءات</option>
                <option value="الدراسات القرآنية">الدراسات القرآنية</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">البريد الإلكتروني</label>
              <input
                type="email"
                className="form-input"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn btn-primary">حفظ</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ===============================================
// صفحة الرسائل العلمية
// ===============================================

function ThesesPage({ theses, members, showToast }) {
  const [showModal, setShowModal] = useState(false);
  const [editingThesis, setEditingThesis] = useState(null);
  const [filters, setFilters] = useState({
    level: '',
    status: '',
    specialization: '',
    search: ''
  });

  const filteredTheses = Object.entries(theses).filter(([_, thesis]) => {
    if (filters.level && thesis.level !== filters.level) return false;
    if (filters.status && thesis.status !== filters.status) return false;
    if (filters.specialization && thesis.specialization !== filters.specialization) return false;
    if (filters.search && !thesis.title.includes(filters.search) && !thesis.studentName?.includes(filters.search)) return false;
    return true;
  });

  const handleSave = (thesisData) => {
    const thesisId = editingThesis?.id || database.ref('theses').push().key;
    database.ref(`theses/${thesisId}`).set(thesisData)
      .then(() => {
        showToast(editingThesis ? 'تم تحديث الرسالة' : 'تم إضافة الرسالة بنجاح');
        setShowModal(false);
        setEditingThesis(null);
      })
      .catch(() => showToast('حدث خطأ', 'error'));
  };

  const handleDelete = (thesisId) => {
    if (confirm('هل أنت متأكد من حذف هذه الرسالة؟')) {
      database.ref(`theses/${thesisId}`).remove()
        .then(() => showToast('تم حذف الرسالة'))
        .catch(() => showToast('حدث خطأ', 'error'));
    }
  };

  return (
    <div className="content-page">
      <div className="page-header">
        <h2 className="page-title">
          <span>📜</span>
          الرسائل العلمية
        </h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <span>➕</span>
          إضافة رسالة
        </button>
      </div>

      <div className="filters-bar">
        <div className="filter-group">
          <label>المرحلة:</label>
          <select
            className="filter-select"
            value={filters.level}
            onChange={(e) => setFilters({ ...filters, level: e.target.value })}
          >
            <option value="">الكل</option>
            <option value="phd">دكتوراه</option>
            <option value="masters">ماجستير</option>
          </select>
        </div>
        <div className="filter-group">
          <label>الحالة:</label>
          <select
            className="filter-select"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">الكل</option>
            <option value="ongoing">جارية</option>
            <option value="completed">منجزة</option>
          </select>
        </div>
        <div className="filter-group">
          <label>التخصص:</label>
          <select
            className="filter-select"
            value={filters.specialization}
            onChange={(e) => setFilters({ ...filters, specialization: e.target.value })}
          >
            <option value="">الكل</option>
            <option value="qiraat">القراءات</option>
            <option value="quran_studies">الدراسات القرآنية</option>
          </select>
        </div>
        <input
          type="text"
          className="search-input"
          placeholder="🔍 بحث..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
      </div>

      <div className="data-table-container">
        {filteredTheses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📜</div>
            <p className="empty-state-text">لا توجد رسائل علمية</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              إضافة رسالة جديدة
            </button>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>عنوان الرسالة</th>
                <th>اسم الطالب</th>
                <th>المشرف</th>
                <th>المرحلة</th>
                <th>التخصص</th>
                <th>الحالة</th>
                <th>السنة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredTheses.map(([id, thesis]) => (
                <tr key={id}>
                  <td>{thesis.title}</td>
                  <td>{thesis.studentName}</td>
                  <td>{members[thesis.supervisorId]?.name || 'غير محدد'}</td>
                  <td>
                    <span className={`badge badge-${thesis.level === 'phd' ? 'primary' : 'secondary'}`}>
                      {thesis.level === 'phd' ? 'دكتوراه' : 'ماجستير'}
                    </span>
                  </td>
                  <td>{thesis.specialization === 'qiraat' ? 'القراءات' : 'الدراسات القرآنية'}</td>
                  <td>
                    <span className={`badge badge-${thesis.status === 'completed' ? 'success' : 'warning'}`}>
                      {thesis.status === 'completed' ? 'منجزة' : 'جارية'}
                    </span>
                  </td>
                  <td>{thesis.year}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => { setEditingThesis({ id, ...thesis }); setShowModal(true); }}
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <ThesisModal
          thesis={editingThesis}
          members={members}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditingThesis(null); }}
        />
      )}
    </div>
  );
}

function ThesisModal({ thesis, members, onSave, onClose }) {
  const [formData, setFormData] = useState({
    title: thesis?.title || '',
    studentName: thesis?.studentName || '',
    supervisorId: thesis?.supervisorId || '',
    coSupervisorId: thesis?.coSupervisorId || '',
    level: thesis?.level || 'phd',
    specialization: thesis?.specialization || 'qiraat',
    status: thesis?.status || 'ongoing',
    year: thesis?.year || CURRENT_YEAR,
    completionDate: thesis?.completionDate || '',
    committeeMembers: thesis?.committeeMembers || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.supervisorId) {
      alert('يرجى ملء الحقول المطلوبة');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{thesis ? 'تعديل الرسالة' : 'إضافة رسالة جديدة'}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">عنوان الرسالة *</label>
              <textarea
                className="form-textarea"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">اسم الطالب</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">السنة</label>
                <select
                  className="form-select"
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                >
                  {YEARS.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">المشرف *</label>
                <select
                  className="form-select"
                  value={formData.supervisorId}
                  onChange={(e) => setFormData({ ...formData, supervisorId: e.target.value })}
                  required
                >
                  <option value="">اختر المشرف</option>
                  {Object.entries(members).map(([id, member]) => (
                    <option key={id} value={id}>{member.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">المشرف المشارك</label>
                <select
                  className="form-select"
                  value={formData.coSupervisorId}
                  onChange={(e) => setFormData({ ...formData, coSupervisorId: e.target.value })}
                >
                  <option value="">لا يوجد</option>
                  {Object.entries(members).map(([id, member]) => (
                    <option key={id} value={id}>{member.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">المرحلة</label>
                <select
                  className="form-select"
                  value={formData.level}
                  onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                >
                  <option value="phd">دكتوراه</option>
                  <option value="masters">ماجستير (مشروع بحثي)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">التخصص</label>
                <select
                  className="form-select"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                >
                  <option value="qiraat">القراءات</option>
                  <option value="quran_studies">الدراسات القرآنية</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">الحالة</label>
                <select
                  className="form-select"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="ongoing">جارية</option>
                  <option value="completed">منجزة</option>
                </select>
              </div>
              {formData.status === 'completed' && (
                <div className="form-group">
                  <label className="form-label">تاريخ المناقشة</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.completionDate}
                    onChange={(e) => setFormData({ ...formData, completionDate: e.target.value })}
                  />
                </div>
              )}
            </div>
            {formData.status === 'completed' && (
              <div className="form-group">
                <label className="form-label">أعضاء لجنة المناقشة</label>
                <textarea
                  className="form-textarea"
                  placeholder="اكتب أسماء أعضاء اللجنة..."
                  value={formData.committeeMembers}
                  onChange={(e) => setFormData({ ...formData, committeeMembers: e.target.value })}
                />
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn btn-primary">حفظ</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ===============================================
// صفحة البحوث
// ===============================================

function ResearchesPage({ researches, members, showToast }) {
  const [showModal, setShowModal] = useState(false);
  const [editingResearch, setEditingResearch] = useState(null);
  const [filters, setFilters] = useState({
    memberId: '',
    citationRange: '',
    search: ''
  });

  const filteredResearches = Object.entries(researches).filter(([_, research]) => {
    if (filters.memberId && research.memberId !== filters.memberId) return false;
    if (filters.citationRange && research.citationRange !== filters.citationRange) return false;
    if (filters.search && !research.title.includes(filters.search)) return false;
    return true;
  });

  const handleSave = (researchData) => {
    const researchId = editingResearch?.id || database.ref('researches').push().key;
    database.ref(`researches/${researchId}`).set(researchData)
      .then(() => {
        showToast(editingResearch ? 'تم تحديث البحث' : 'تم إضافة البحث بنجاح');
        setShowModal(false);
        setEditingResearch(null);
      })
      .catch(() => showToast('حدث خطأ', 'error'));
  };

  const handleDelete = (researchId) => {
    if (confirm('هل أنت متأكد من حذف هذا البحث؟')) {
      database.ref(`researches/${researchId}`).remove()
        .then(() => showToast('تم حذف البحث'))
        .catch(() => showToast('حدث خطأ', 'error'));
    }
  };

  return (
    <div className="content-page">
      <div className="page-header">
        <h2 className="page-title">
          <span>📚</span>
          البحوث العلمية
        </h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <span>➕</span>
          إضافة بحث
        </button>
      </div>

      <div className="filters-bar">
        <div className="filter-group">
          <label>العضو:</label>
          <select
            className="filter-select"
            value={filters.memberId}
            onChange={(e) => setFilters({ ...filters, memberId: e.target.value })}
          >
            <option value="">الكل</option>
            {Object.entries(members).map(([id, member]) => (
              <option key={id} value={id}>{member.name}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>الاقتباسات:</label>
          <select
            className="filter-select"
            value={filters.citationRange}
            onChange={(e) => setFilters({ ...filters, citationRange: e.target.value })}
          >
            <option value="">الكل</option>
            {CITATION_RANGES.map(range => (
              <option key={range.id} value={range.id}>{range.name}</option>
            ))}
          </select>
        </div>
        <input
          type="text"
          className="search-input"
          placeholder="🔍 بحث..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
      </div>

      <div className="data-table-container">
        {filteredResearches.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📚</div>
            <p className="empty-state-text">لا توجد بحوث مسجلة</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              إضافة بحث جديد
            </button>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>عنوان البحث</th>
                <th>الباحث</th>
                <th>المجلة</th>
                <th>السنة</th>
                <th>الاقتباسات المتوقعة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredResearches.map(([id, research]) => (
                <tr key={id}>
                  <td>{research.title}</td>
                  <td>{members[research.memberId]?.name || 'غير محدد'}</td>
                  <td>{research.journal}</td>
                  <td>{research.year}</td>
                  <td>
                    <span className="badge badge-info">
                      {CITATION_RANGES.find(c => c.id === research.citationRange)?.name || '-'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => { setEditingResearch({ id, ...research }); setShowModal(true); }}
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <ResearchModal
          research={editingResearch}
          members={members}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditingResearch(null); }}
        />
      )}
    </div>
  );
}

function ResearchModal({ research, members, onSave, onClose }) {
  const [formData, setFormData] = useState({
    title: research?.title || '',
    memberId: research?.memberId || '',
    journal: research?.journal || '',
    year: research?.year || CURRENT_YEAR,
    citationRange: research?.citationRange || 'less_10',
    link: research?.link || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.memberId) {
      alert('يرجى ملء الحقول المطلوبة');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{research ? 'تعديل البحث' : 'إضافة بحث جديد'}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">عنوان البحث *</label>
              <textarea
                className="form-textarea"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">الباحث *</label>
                <select
                  className="form-select"
                  value={formData.memberId}
                  onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                  required
                >
                  <option value="">اختر الباحث</option>
                  {Object.entries(members).map(([id, member]) => (
                    <option key={id} value={id}>{member.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">السنة</label>
                <select
                  className="form-select"
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                >
                  {YEARS.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">المجلة / جهة النشر</label>
              <input
                type="text"
                className="form-input"
                value={formData.journal}
                onChange={(e) => setFormData({ ...formData, journal: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">الاقتباسات المتوقعة</label>
              <select
                className="form-select"
                value={formData.citationRange}
                onChange={(e) => setFormData({ ...formData, citationRange: e.target.value })}
              >
                {CITATION_RANGES.map(range => (
                  <option key={range.id} value={range.id}>{range.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">رابط البحث</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://..."
                value={formData.link}
                onChange={(e) => setFormData({ ...formData, link: e.target.value })}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn btn-primary">حفظ</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ===============================================
// صفحة المؤتمرات
// ===============================================

function ConferencesPage({ conferences, members, showToast }) {
  const [showModal, setShowModal] = useState(false);
  const [editingConference, setEditingConference] = useState(null);
  const [filters, setFilters] = useState({
    memberId: '',
    participationType: '',
    search: ''
  });

  const filteredConferences = Object.entries(conferences).filter(([_, conf]) => {
    if (filters.memberId && conf.memberId !== filters.memberId) return false;
    if (filters.participationType && conf.participationType !== filters.participationType) return false;
    if (filters.search && !conf.name.includes(filters.search)) return false;
    return true;
  });

  const handleSave = (confData) => {
    const confId = editingConference?.id || database.ref('conferences').push().key;
    database.ref(`conferences/${confId}`).set(confData)
      .then(() => {
        showToast(editingConference ? 'تم تحديث المؤتمر' : 'تم إضافة المؤتمر بنجاح');
        setShowModal(false);
        setEditingConference(null);
      })
      .catch(() => showToast('حدث خطأ', 'error'));
  };

  const handleDelete = (confId) => {
    if (confirm('هل أنت متأكد من حذف هذا المؤتمر؟')) {
      database.ref(`conferences/${confId}`).remove()
        .then(() => showToast('تم حذف المؤتمر'))
        .catch(() => showToast('حدث خطأ', 'error'));
    }
  };

  return (
    <div className="content-page">
      <div className="page-header">
        <h2 className="page-title">
          <span>🎤</span>
          المؤتمرات
        </h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <span>➕</span>
          إضافة مؤتمر
        </button>
      </div>

      <div className="filters-bar">
        <div className="filter-group">
          <label>العضو:</label>
          <select
            className="filter-select"
            value={filters.memberId}
            onChange={(e) => setFilters({ ...filters, memberId: e.target.value })}
          >
            <option value="">الكل</option>
            {Object.entries(members).map(([id, member]) => (
              <option key={id} value={id}>{member.name}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>نوع المشاركة:</label>
          <select
            className="filter-select"
            value={filters.participationType}
            onChange={(e) => setFilters({ ...filters, participationType: e.target.value })}
          >
            <option value="">الكل</option>
            <option value="attendance">حضور</option>
            <option value="paper">مشاركة بورقة</option>
          </select>
        </div>
        <input
          type="text"
          className="search-input"
          placeholder="🔍 بحث..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
      </div>

      <div className="data-table-container">
        {filteredConferences.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎤</div>
            <p className="empty-state-text">لا توجد مؤتمرات مسجلة</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              إضافة مؤتمر جديد
            </button>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>اسم المؤتمر</th>
                <th>العضو</th>
                <th>نوع المشاركة</th>
                <th>عنوان الورقة</th>
                <th>المكان</th>
                <th>التاريخ</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredConferences.map(([id, conf]) => (
                <tr key={id}>
                  <td>{conf.name}</td>
                  <td>{members[conf.memberId]?.name || 'غير محدد'}</td>
                  <td>
                    <span className={`badge badge-${conf.participationType === 'paper' ? 'success' : 'info'}`}>
                      {conf.participationType === 'paper' ? 'مشاركة بورقة' : 'حضور'}
                    </span>
                  </td>
                  <td>{conf.paperTitle || '-'}</td>
                  <td>{conf.location}</td>
                  <td>{conf.date}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => { setEditingConference({ id, ...conf }); setShowModal(true); }}
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <ConferenceModal
          conference={editingConference}
          members={members}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditingConference(null); }}
        />
      )}
    </div>
  );
}

function ConferenceModal({ conference, members, onSave, onClose }) {
  const [formData, setFormData] = useState({
    name: conference?.name || '',
    memberId: conference?.memberId || '',
    participationType: conference?.participationType || 'attendance',
    paperTitle: conference?.paperTitle || '',
    location: conference?.location || '',
    date: conference?.date || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.memberId) {
      alert('يرجى ملء الحقول المطلوبة');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{conference ? 'تعديل المؤتمر' : 'إضافة مؤتمر جديد'}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">اسم المؤتمر *</label>
              <input
                type="text"
                className="form-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">العضو *</label>
                <select
                  className="form-select"
                  value={formData.memberId}
                  onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                  required
                >
                  <option value="">اختر العضو</option>
                  {Object.entries(members).map(([id, member]) => (
                    <option key={id} value={id}>{member.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">نوع المشاركة</label>
                <select
                  className="form-select"
                  value={formData.participationType}
                  onChange={(e) => setFormData({ ...formData, participationType: e.target.value })}
                >
                  <option value="attendance">حضور</option>
                  <option value="paper">مشاركة بورقة</option>
                </select>
              </div>
            </div>
            {formData.participationType === 'paper' && (
              <div className="form-group">
                <label className="form-label">عنوان الورقة</label>
                <textarea
                  className="form-textarea"
                  value={formData.paperTitle}
                  onChange={(e) => setFormData({ ...formData, paperTitle: e.target.value })}
                />
              </div>
            )}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">المكان</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">التاريخ</label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn btn-primary">حفظ</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ===============================================
// صفحة الندوات والورش
// ===============================================

function WorkshopsPage({ workshops, members, showToast }) {
  const [showModal, setShowModal] = useState(false);
  const [editingWorkshop, setEditingWorkshop] = useState(null);
  const [filters, setFilters] = useState({
    memberId: '',
    type: '',
    participationType: '',
    search: ''
  });

  const filteredWorkshops = Object.entries(workshops).filter(([_, ws]) => {
    if (filters.memberId && ws.memberId !== filters.memberId) return false;
    if (filters.type && ws.type !== filters.type) return false;
    if (filters.participationType && ws.participationType !== filters.participationType) return false;
    if (filters.search && !ws.name.includes(filters.search)) return false;
    return true;
  });

  const handleSave = (wsData) => {
    const wsId = editingWorkshop?.id || database.ref('workshops').push().key;
    database.ref(`workshops/${wsId}`).set(wsData)
      .then(() => {
        showToast(editingWorkshop ? 'تم التحديث' : 'تمت الإضافة بنجاح');
        setShowModal(false);
        setEditingWorkshop(null);
      })
      .catch(() => showToast('حدث خطأ', 'error'));
  };

  const handleDelete = (wsId) => {
    if (confirm('هل أنت متأكد من الحذف؟')) {
      database.ref(`workshops/${wsId}`).remove()
        .then(() => showToast('تم الحذف'))
        .catch(() => showToast('حدث خطأ', 'error'));
    }
  };

  return (
    <div className="content-page">
      <div className="page-header">
        <h2 className="page-title">
          <span>🎓</span>
          الندوات والورش
        </h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <span>➕</span>
          إضافة ندوة/ورشة
        </button>
      </div>

      <div className="filters-bar">
        <div className="filter-group">
          <label>العضو:</label>
          <select
            className="filter-select"
            value={filters.memberId}
            onChange={(e) => setFilters({ ...filters, memberId: e.target.value })}
          >
            <option value="">الكل</option>
            {Object.entries(members).map(([id, member]) => (
              <option key={id} value={id}>{member.name}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>النوع:</label>
          <select
            className="filter-select"
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          >
            <option value="">الكل</option>
            <option value="seminar">ندوة</option>
            <option value="workshop">ورشة عمل</option>
          </select>
        </div>
        <div className="filter-group">
          <label>نوع المشاركة:</label>
          <select
            className="filter-select"
            value={filters.participationType}
            onChange={(e) => setFilters({ ...filters, participationType: e.target.value })}
          >
            <option value="">الكل</option>
            <option value="attendance">حضور</option>
            <option value="paper">مشاركة</option>
          </select>
        </div>
        <input
          type="text"
          className="search-input"
          placeholder="🔍 بحث..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
      </div>

      <div className="data-table-container">
        {filteredWorkshops.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎓</div>
            <p className="empty-state-text">لا توجد ندوات أو ورش مسجلة</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              إضافة ندوة/ورشة جديدة
            </button>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>الاسم</th>
                <th>النوع</th>
                <th>العضو</th>
                <th>نوع المشاركة</th>
                <th>الجهة المنظمة</th>
                <th>التاريخ</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredWorkshops.map(([id, ws]) => (
                <tr key={id}>
                  <td>{ws.name}</td>
                  <td>
                    <span className={`badge badge-${ws.type === 'seminar' ? 'primary' : 'secondary'}`}>
                      {ws.type === 'seminar' ? 'ندوة' : 'ورشة عمل'}
                    </span>
                  </td>
                  <td>{members[ws.memberId]?.name || 'غير محدد'}</td>
                  <td>
                    <span className={`badge badge-${ws.participationType === 'paper' ? 'success' : 'info'}`}>
                      {ws.participationType === 'paper' ? 'مشاركة' : 'حضور'}
                    </span>
                  </td>
                  <td>{ws.organizer}</td>
                  <td>{ws.date}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => { setEditingWorkshop({ id, ...ws }); setShowModal(true); }}
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <WorkshopModal
          workshop={editingWorkshop}
          members={members}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditingWorkshop(null); }}
        />
      )}
    </div>
  );
}

function WorkshopModal({ workshop, members, onSave, onClose }) {
  const [formData, setFormData] = useState({
    name: workshop?.name || '',
    type: workshop?.type || 'seminar',
    memberId: workshop?.memberId || '',
    participationType: workshop?.participationType || 'attendance',
    organizer: workshop?.organizer || '',
    date: workshop?.date || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.memberId) {
      alert('يرجى ملء الحقول المطلوبة');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{workshop ? 'تعديل' : 'إضافة ندوة/ورشة جديدة'}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">الاسم *</label>
              <input
                type="text"
                className="form-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">النوع</label>
                <select
                  className="form-select"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="seminar">ندوة</option>
                  <option value="workshop">ورشة عمل</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">العضو *</label>
                <select
                  className="form-select"
                  value={formData.memberId}
                  onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                  required
                >
                  <option value="">اختر العضو</option>
                  {Object.entries(members).map(([id, member]) => (
                    <option key={id} value={id}>{member.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">نوع المشاركة</label>
                <select
                  className="form-select"
                  value={formData.participationType}
                  onChange={(e) => setFormData({ ...formData, participationType: e.target.value })}
                >
                  <option value="attendance">حضور</option>
                  <option value="paper">مشاركة</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">التاريخ</label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">الجهة المنظمة</label>
              <input
                type="text"
                className="form-input"
                value={formData.organizer}
                onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn btn-primary">حفظ</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ===============================================
// تشغيل التطبيق
// ===============================================

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
