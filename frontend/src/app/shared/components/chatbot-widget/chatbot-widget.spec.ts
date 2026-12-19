import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ChatbotWidget } from './chatbot-widget';

describe('ChatbotWidget', () => {
  it('should create and render', async () => {
    await TestBed.configureTestingModule({
      imports: [ChatbotWidget],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(ChatbotWidget);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
