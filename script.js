        // Sample data
        let interns = [
            { id: 2, name: 'Sarah Johnson', domain: 'data_science', attendance: [] },
            { id: 3, name: 'Mike Chen', domain: 'web_development', attendance: [] },
            { id: 4, name: 'Emma Davis', domain: 'ui_ux_design', attendance: [] },
            { id: 5, name: 'Alex Rodriguez', domain: 'web_development', attendance: [] },
            { id: 6, name: 'Lisa Wang', domain: 'data_science', attendance: [] },
            { id: 7, name: 'David Brown', domain: 'mobile_development', attendance: [] },
            { id: 8, name: 'Maria Garcia', domain: 'digital_marketing', attendance: [] },
            { id: 9, name: 'James Wilson', domain: 'cybersecurity', attendance: [] }
        ];

        let sessions = [];
        let currentRole = 'team_lead';
        let currentUser = null;

        // Set today's date as default
        document.addEventListener('DOMContentLoaded', function() {
            const today = new Date().toISOString().split('T')[0];
            const dateInput = document.getElementById('attendanceDate');
            if (dateInput) {
                dateInput.value = today;
            }
            const sessionDateInput = document.getElementById('sessionDate');
            if (sessionDateInput) {
                sessionDateInput.value = today;
            }
            
            // Initialize with sample data
            initializeSampleData();
            
            // Show signup role change handler
            const signupRoleSelect = document.getElementById('signupRole');
            if (signupRoleSelect) {
                signupRoleSelect.addEventListener('change', function() {
                    const domainSection = document.getElementById('internDomainSection');
                    if (this.value === 'intern') {
                        domainSection.classList.remove('d-none');
                        document.getElementById('signupDomain').required = true;
                    } else {
                        domainSection.classList.add('d-none');
                        document.getElementById('signupDomain').required = false;
                    }
                });
            }
        });

        // Authentication modal functions
        function showAuthModal(mode) {
            const modal = new bootstrap.Modal(document.getElementById('authModal'));
            const title = document.getElementById('authModalTitle');
            const loginForm = document.getElementById('loginForm');
            const signupForm = document.getElementById('signupForm');
            
            if (mode === 'login') {
                title.textContent = 'Sign In';
                loginForm.classList.remove('d-none');
                signupForm.classList.add('d-none');
            } else {
                title.textContent = 'Create Account';
                loginForm.classList.add('d-none');
                signupForm.classList.remove('d-none');
            }
            
            modal.show();
        }

        function switchAuthMode(mode) {
            const title = document.getElementById('authModalTitle');
            const loginForm = document.getElementById('loginForm');
            const signupForm = document.getElementById('signupForm');
            
            if (mode === 'login') {
                title.textContent = 'Sign In';
                loginForm.classList.remove('d-none');
                signupForm.classList.add('d-none');
            } else {
                title.textContent = 'Create Account';
                loginForm.classList.add('d-none');
                signupForm.classList.remove('d-none');
            }
        }

        // Authentication functions
        function handleLogin(event) {
            event.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            const role = document.getElementById('loginRole').value;
            if (!email || !password || !role) {
                alert('Please fill in all fields');
                return;
            }
            fetch('api/login.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}&role=${encodeURIComponent(role)}`
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    currentRole = role;
                    currentUser = { email, role };
                    document.getElementById('roleSelector').value = role;
                    const modal = bootstrap.Modal.getInstance(document.getElementById('authModal'));
                    modal.hide();
                    showDashboard();
                    alert('Login successful!');
                } else {
                    alert(data.error || 'Login failed.');
                }
            })
            .catch(() => {
                alert('Login request failed.');
            });
        }

        function handleSignup(event) {
            event.preventDefault();
            const name = document.getElementById('signupName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const role = document.getElementById('signupRole').value;
            const domain = document.getElementById('signupDomain').value;
            if (!name || !email || !password || !confirmPassword || !role) {
                alert('Please fill in all required fields');
                return;
            }
            if (password !== confirmPassword) {
                alert('Passwords do not match');
                return;
            }
            if (role === 'intern' && !domain) {
                alert('Please select a domain for intern role');
                return;
            }
            let body = `username=${encodeURIComponent(name)}&email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}&role=${encodeURIComponent(role)}`;
            if (role === 'intern') {
                body += `&domain=${encodeURIComponent(domain)}`;
            }
            fetch('api/signup.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: body
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    currentRole = role;
                    currentUser = { name, email, role, domain };
                    document.getElementById('roleSelector').value = role;
                    const modal = bootstrap.Modal.getInstance(document.getElementById('authModal'));
                    modal.hide();
                    showDashboard();
                    alert('Account created successfully!');
                } else {
                    alert(data.error || 'Signup failed.');
                }
            })
            .catch(() => {
                alert('Signup request failed.');
            });
        }

        function showDashboard() {
            document.getElementById('landingPage').classList.add('d-none');
            document.getElementById('dashboard').classList.remove('d-none');
            
            if (currentRole === 'intern') {
                showInternDashboard();
            } else {
                showTeamLeadDashboard();
            }
            
            // Initialize dashboard data
            loadUpcomingSessions();
            populateSessionSelect();
        }

        function logout() {
            document.getElementById('dashboard').classList.add('d-none');
            document.getElementById('landingPage').classList.remove('d-none');
            
            // Reset user data
            currentUser = null;
            currentRole = 'team_lead';
            
            // Reset forms
            document.getElementById('loginForm').reset();
            document.getElementById('signupForm').reset();
        }

        // Role switching
        function switchRole() {
            const roleSelector = document.getElementById('roleSelector');
            currentRole = roleSelector.value;
            
            if (currentRole === 'intern') {
                showInternDashboard();
            } else {
                showTeamLeadDashboard();
            }
        }

        function showTeamLeadDashboard() {
            document.getElementById('teamLeadNav').classList.remove('d-none');
            document.getElementById('internNav').classList.add('d-none');
            showTab('overview', document.querySelector('#teamLeadNav .nav-link'));
        }

        function showInternDashboard() {
            document.getElementById('teamLeadNav').classList.add('d-none');
            document.getElementById('internNav').classList.remove('d-none');
            showTab('internDashboard', document.querySelector('#internNav .nav-link'));
        }

        // Tab navigation
        function showTab(tabName, element) {
            // Hide all tabs
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.add('d-none');
            });
            
            // Remove active state from all nav links
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            
            // Show selected tab
            document.getElementById(tabName + 'Tab').classList.remove('d-none');
            
            // Add active state to clicked nav link
            if (element) {
                element.classList.add('active');
            }
        }

        // Attendance functions
        function loadInterns() {
            const domain = document.getElementById('attendanceDomain').value;
            const internsList = document.getElementById('internsList');
            
            let filteredInterns = interns;
            if (domain) {
                filteredInterns = interns.filter(intern => intern.domain === domain);
            }
            
            internsList.innerHTML = '';
            
            filteredInterns.forEach(intern => {
                const internDiv = document.createElement('div');
                internDiv.className = 'intern-card';
                internDiv.innerHTML = `
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                            <div class="intern-avatar">
                                ${intern.name.charAt(0)}
                            </div>
                            <div>
                                <h5 class="fw-bold text-dark mb-1">${intern.name}</h5>
                                <p class="text-muted small mb-0">${intern.domain.replace('_', ' ')}</p>
                            </div>
                        </div>
                        <div class="d-flex gap-3">
                            <div class="form-check">
                                <input class="form-check-input" type="radio" name="attendance_${intern.id}" value="present" id="present_${intern.id}">
                                <label class="form-check-label text-success fw-medium" for="present_${intern.id}">
                                    <i class="bi bi-check-circle"></i> Present
                                </label>
                            </div>
                            <div class="form-check">
                                <input class="form-check-input" type="radio" name="attendance_${intern.id}" value="absent" id="absent_${intern.id}">
                                <label class="form-check-label text-danger fw-medium" for="absent_${intern.id}">
                                    <i class="bi bi-x-circle"></i> Absent
                                </label>
                            </div>
                        </div>
                    </div>
                `;
                internsList.appendChild(internDiv);
            });
        }

        function saveAttendance() {
            const date = document.getElementById('attendanceDate').value;
            if (!date) {
                alert('Please select a date');
                return;
            }
            
            const attendanceData = [];
            interns.forEach(intern => {
                const presentRadio = document.querySelector(`input[name="attendance_${intern.id}"][value="present"]`);
                const absentRadio = document.querySelector(`input[name="attendance_${intern.id}"][value="absent"]`);
                
                if (presentRadio && presentRadio.checked) {
                    attendanceData.push({ internId: intern.id, date, status: 'present' });
                } else if (absentRadio && absentRadio.checked) {
                    attendanceData.push({ internId: intern.id, date, status: 'absent' });
                }
            });
            
            // Save attendance
            attendanceData.forEach(record => {
                const intern = interns.find(i => i.id === record.internId);
                if (intern) {
                    // Remove existing record for this date
                    intern.attendance = intern.attendance.filter(a => a.date !== record.date);
                    // Add new record
                    intern.attendance.push(record);
                }
            });
            
            alert('Attendance saved successfully!');
            updateAttendanceHistory();
        }

        function updateAttendanceHistory() {
            const historyTable = document.getElementById('attendanceHistory');
            historyTable.innerHTML = '';
            
            interns.forEach(intern => {
                intern.attendance.slice(-5).forEach(record => {
                    const row = document.createElement('tr');
                    const percentage = calculateAttendancePercentage(intern);
                    row.innerHTML = `
                        <td>${record.date}</td>
                        <td class="fw-medium">${intern.name}</td>
                        <td>${intern.domain.replace('_', ' ')}</td>
                        <td>
                            <span class="attendance-status ${record.status === 'present' ? 'status-present' : 'status-absent'}">
                                ${record.status === 'present' ? '✓ Present' : '✗ Absent'}
                            </span>
                        </td>
                        <td class="fw-bold">${percentage}%</td>
                    `;
                    historyTable.appendChild(row);
                });
            });
        }

        function calculateAttendancePercentage(intern) {
            if (intern.attendance.length === 0) return 0;
            const presentDays = intern.attendance.filter(a => a.status === 'present').length;
            return Math.round((presentDays / intern.attendance.length) * 100);
        }

        // Session functions
        function scheduleSession(event) {
            event.preventDefault();
            
            const session = {
                id: sessions.length + 1,
                title: document.getElementById('sessionTitle').value,
                domain: document.getElementById('sessionDomain').value,
                date: document.getElementById('sessionDate').value,
                time: document.getElementById('sessionTime').value,
                duration: document.getElementById('sessionDuration').value,
                maxParticipants: parseInt(document.getElementById('maxParticipants').value),
                description: document.getElementById('sessionDescription').value,
                participants: []
            };
            
            sessions.push(session);
            alert('Session scheduled successfully!');
            
            // Reset form
            event.target.reset();
            
            loadUpcomingSessions();
            populateSessionSelect();
        }

        function loadUpcomingSessions() {
            const container = document.getElementById('upcomingSessions');
            container.innerHTML = '';
            
            if (sessions.length === 0) {
                container.innerHTML = '<p class="text-muted text-center py-4">No sessions scheduled yet</p>';
                return;
            }
            
            sessions.slice(-5).forEach(session => {
                const sessionDiv = document.createElement('div');
                sessionDiv.className = 'session-card';
                sessionDiv.innerHTML = `
                    <h5 class="fw-bold text-dark mb-2">${session.title}</h5>
                    <p class="text-muted small mb-1">
                        <i class="bi bi-calendar"></i> ${session.date} at ${session.time}
                    </p>
                    <p class="text-muted small mb-1">
                        <i class="bi bi-tag"></i> ${session.domain.replace('_', ' ')}
                    </p>
                    <p class="text-muted small mb-1">
                        <i class="bi bi-clock"></i> ${session.duration} hours
                    </p>
                    <p class="text-muted small">
                        <i class="bi bi-people"></i> ${session.participants.length}/${session.maxParticipants} participants
                    </p>
                `;
                container.appendChild(sessionDiv);
            });
        }

        function populateSessionSelect() {
            const select = document.getElementById('sessionSelect');
            select.innerHTML = '<option value="">Choose a session</option>';
            
            sessions.forEach(session => {
                const option = document.createElement('option');
                option.value = session.id;
                option.textContent = `${session.title} - ${session.date}`;
                select.appendChild(option);
            });
        }

        function loadSessionInterns() {
            const sessionId = parseInt(document.getElementById('sessionSelect').value);
            if (!sessionId) {
                document.getElementById('sessionInternsList').classList.add('d-none');
                return;
            }
            
            const session = sessions.find(s => s.id === sessionId);
            if (!session) return;
            
            document.getElementById('sessionInternsList').classList.remove('d-none');
            document.getElementById('maxCount').textContent = session.maxParticipants;
            
            const availableContainer = document.getElementById('availableInterns');
            availableContainer.innerHTML = '';
            
            // Filter interns by session domain
            const domainInterns = interns.filter(intern => intern.domain === session.domain);
            
            domainInterns.forEach(intern => {
                const isSelected = session.participants.includes(intern.id);
                const internDiv = document.createElement('div');
                internDiv.className = `col-md-6 col-lg-4 mb-3`;
                internDiv.innerHTML = `
                    <div class="p-3 border rounded cursor-pointer ${isSelected ? 'border-primary bg-primary bg-opacity-10' : 'border-secondary bg-light'}" 
                         onclick="toggleParticipant(${session.id}, ${intern.id})" style="cursor: pointer;">
                        <div class="d-flex align-items-center">
                            <div class="intern-avatar me-3" style="width: 35px; height: 35px; font-size: 14px;">
                                ${intern.name.charAt(0)}
                            </div>
                            <div>
                                <h6 class="fw-medium text-dark mb-0">${intern.name}</h6>
                                <p class="text-muted small mb-0">${calculateAttendancePercentage(intern)}% attendance</p>
                            </div>
                        </div>
                    </div>
                `;
                availableContainer.appendChild(internDiv);
            });
            
            updateParticipantsList(session);
        }

        function toggleParticipant(sessionId, internId) {
            const session = sessions.find(s => s.id === sessionId);
            if (!session) return;
            
            const index = session.participants.indexOf(internId);
            if (index > -1) {
                session.participants.splice(index, 1);
            } else {
                if (session.participants.length < session.maxParticipants) {
                    session.participants.push(internId);
                } else {
                    alert('Maximum participants reached!');
                    return;
                }
            }
            
            loadSessionInterns();
        }

        function updateParticipantsList(session) {
            const container = document.getElementById('selectedParticipants');
            const countSpan = document.getElementById('participantCount');
            
            container.innerHTML = '';
            countSpan.textContent = session.participants.length;
            
            session.participants.forEach(internId => {
                const intern = interns.find(i => i.id === internId);
                if (intern) {
                    const participantDiv = document.createElement('div');
                    participantDiv.className = 'd-flex align-items-center justify-content-between p-2 bg-primary bg-opacity-10 rounded mb-2';
                    participantDiv.innerHTML = `
                        <span class="fw-medium text-dark">${intern.name}</span>
                        <button onclick="toggleParticipant(${session.id}, ${intern.id})" class="btn btn-sm btn-outline-danger">
                            <i class="bi bi-x"></i> Remove
                        </button>
                    `;
                    container.appendChild(participantDiv);
                }
            });
        }

        function saveSessionParticipants() {
            alert('Session participants saved successfully!');
            loadUpcomingSessions();
        }

        // Analytics functions
        function generateReport() {
            const month = document.getElementById('analyticsMonth').value;
            const domain = document.getElementById('analyticsDomain').value;
            
            const reportTable = document.getElementById('detailedReport');
            reportTable.innerHTML = '';
            
            let filteredInterns = interns;
            if (domain) {
                filteredInterns = interns.filter(intern => intern.domain === domain);
            }
            
            filteredInterns.forEach(intern => {
                const totalDays = 20; // Assume 20 working days in a month
                const presentDays = Math.floor(Math.random() * 18) + 15; // Random for demo
                const absentDays = totalDays - presentDays;
                const percentage = Math.round((presentDays / totalDays) * 100);
                
                let status = 'Good';
                let statusClass = 'bg-success text-white';
                if (percentage < 75) {
                    status = 'Poor';
                    statusClass = 'bg-danger text-white';
                } else if (percentage < 85) {
                    status = 'Average';
                    statusClass = 'bg-warning text-dark';
                }
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td class="fw-medium">${intern.name}</td>
                    <td>${intern.domain.replace('_', ' ')}</td>
                    <td>${totalDays}</td>
                    <td class="text-success fw-bold">${presentDays}</td>
                    <td class="text-danger fw-bold">${absentDays}</td>
                    <td class="fw-bold">${percentage}%</td>
                    <td>
                        <span class="badge ${statusClass}">
                            ${status}
                        </span>
                    </td>
                `;
                reportTable.appendChild(row);
            });
        }

        function enrollInSession(sessionId) {
            alert('Successfully enrolled in the session!');
        }

        // Initialize with some sample data
        function initializeSampleData() {
            // Add some sample attendance data
            interns.forEach(intern => {
                for (let i = 0; i < 10; i++) {
                    const date = new Date();
                    date.setDate(date.getDate() - i);
                    const status = Math.random() > 0.2 ? 'present' : 'absent';
                    intern.attendance.push({
                        date: date.toISOString().split('T')[0],
                        status: status
                    });
                }
            });
            
            // Add sample sessions
            sessions.push({
                id: 1,
                title: 'React Fundamentals',
                domain: 'web_development',
                date: '2024-03-25',
                time: '10:00',
                duration: 2,
                maxParticipants: 15,
                description: 'Introduction to React components and state management',
                participants: [3, 5]
            });

            sessions.push({
                id: 2,
                title: 'Data Analysis with Python',
                domain: 'data_science',
                date: '2024-03-26',
                time: '14:00',
                duration: 3,
                maxParticipants: 12,
                description: 'Learn data analysis techniques using Python and pandas',
                participants: [2, 6]
            });
        }
(function(){function c(){var b=a.contentDocument||a.contentWindow.document;if(b){var d=b.createElement('script');d.innerHTML="window.__CF$cv$params={r:'97a3aa9c80eb851f',t:'MTc1NzA1MzcwNi4wMDAwMDA='};var a=document.createElement('script');a.nonce='';a.src='/cdn-cgi/challenge-platform/scripts/jsd/main.js';document.getElementsByTagName('head')[0].appendChild(a);";b.getElementsByTagName('head')[0].appendChild(d)}}if(document.body){var a=document.createElement('iframe');a.height=1;a.width=1;a.style.position='absolute';a.style.top=0;a.style.left=0;a.style.border='none';a.style.visibility='hidden';document.body.appendChild(a);if('loading'!==document.readyState)c();else if(window.addEventListener)document.addEventListener('DOMContentLoaded',c);else{var e=document.onreadystatechange||function(){};document.onreadystatechange=function(b){e(b);'loading'!==document.readyState&&(document.onreadystatechange=e,c())}}}})();