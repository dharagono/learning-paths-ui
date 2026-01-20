import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

const environment = { apiUrl: 'http://localhost:5000' };

interface Certificate {
  id: string;
  courseId: string;
  courseTitle: string;
  certificateNumber: string;
  issuedAt: string;
  score: number | null;
}

@Component({
  selector: 'app-my-certificates',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">
      <header class="mb-8">
        <h1 class="text-2xl font-bold text-slate-800">My Certificates</h1>
        <p class="text-slate-500">Your earned achievements</p>
      </header>

      @if (isLoading()) {
        <div class="text-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      } @else if (certificates().length === 0) {
        <div class="card p-8 text-center">
          <div class="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
            </svg>
          </div>
          <h3 class="font-bold text-lg mb-2">No certificates yet</h3>
          <p class="text-slate-500 mb-4">Complete a course and pass the exam to earn your first certificate!</p>
        </div>
      } @else {
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (cert of certificates(); track cert.id) {
            <div class="card overflow-hidden group">
              <!-- Certificate Preview -->
              <div class="bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500 p-6 text-white">
                <div class="flex justify-between items-start mb-4">
                  <svg class="w-10 h-10 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
                  </svg>
                  @if (cert.score) {
                    <span class="bg-white/20 px-2 py-1 rounded text-sm font-bold">{{ cert.score }}%</span>
                  }
                </div>
                <h3 class="font-bold text-lg mb-1">Certificate of Completion</h3>
                <p class="text-white/80 text-sm truncate">{{ cert.courseTitle }}</p>
              </div>
              
              <div class="p-4">
                <div class="flex justify-between items-center text-sm text-slate-500 mb-4">
                  <span>{{ cert.certificateNumber }}</span>
                  <span>{{ formatDate(cert.issuedAt) }}</span>
                </div>
                
                <button 
                  (click)="downloadCertificate(cert.id)"
                  class="btn-primary w-full text-sm">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                  Download PDF
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `
})
export class MyCertificatesComponent implements OnInit {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/certificates`;

  isLoading = signal(false);
  certificates = signal<Certificate[]>([]);

  ngOnInit() {
    this.loadCertificates();
  }

  async loadCertificates() {
    this.isLoading.set(true);
    try {
      const certs = await this.http.get<Certificate[]>(this.apiUrl).toPromise();
      this.certificates.set(certs ?? []);
    } catch (err) {
      console.error('Failed to load certificates', err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async downloadCertificate(certId: string) {
    this.isLoading.set(true);
    try {
      const blob = await this.http.get(`${this.apiUrl}/${certId}/download`, {
        responseType: 'blob'
      }).toPromise();

      if (blob) {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `certificate-${certId}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Failed to download certificate', err);
    } finally {
      this.isLoading.set(false);
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }
}
