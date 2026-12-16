import React, { useEffect, useRef, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";

const EMPTY = { name: "", email: "", company: "", message: "" };

// サーバーの応答を読む。PHP の警告などが JSON の前後に混ざっていても、結果だけは取り出す
const readResult = (text) => {
  try {
    return JSON.parse(text);
  } catch (e) {
    const m = text.match(/"status"\s*:\s*"(mail_sent|mail_failed|validation_failed|acceptance_missing|spam|aborted)"/);
    return m ? { status: m[1] } : null;
  }
};

const ContactForm = () => {
  const [formData, setFormData] = useState(EMPTY);
  const [message, setMessage] = useState("");
  const [token, setToken] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const sendingRef = useRef(false); // 連打による二重送信を防ぐ
  const captchaRef = useRef(null);
  const dialogRef = useRef(null);

  // 送信が完了したら、お知らせを開く
  useEffect(() => {
    if (sent && !dialogRef.current?.open) dialogRef.current?.showModal();
  }, [sent]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sendingRef.current) return;
    if (!token) {
      setMessage("reCAPTCHA認証が必要です。");
      return;
    }

    sendingRef.current = true;
    setSending(true);
    setMessage("");

    const formPayload = new FormData();
    formPayload.append("your-name", formData.name);
    formPayload.append("your-email", formData.email);
    formPayload.append("your-company", formData.company); // 追加
    formPayload.append("your-message", formData.message);
    formPayload.append("g-recaptcha-response", token);

    try {
      const res = await fetch(
        "https://p-o.ltd/wp-json/contact-form-7/v1/contact-forms/67/feedback",
        {
          method: "POST",
          body: formPayload,
        },
      );
      const text = await res.text();
      const result = readResult(text);
      if (result?.status === "mail_sent") {
        setFormData(EMPTY);
        setSent(true);
      } else {
        console.error("[contact]", res.status, text.slice(0, 500));
        setMessage(
          result?.status
            ? "送信できませんでした。内容をご確認のうえ、もう一度お試しください。"
            : "送信結果を確認できませんでした。すでに届いている場合がありますので、再送信の前に少しお待ちください。",
        );
      }
    } catch (err) {
      console.error("[contact]", err);
      setMessage("通信エラーのため、送信結果を確認できませんでした。通信環境をご確認ください。");
    } finally {
      // reCAPTCHA の認証は1回しか使えないので、毎回リセットする
      captchaRef.current?.reset();
      setToken("");
      sendingRef.current = false;
      setSending(false);
    }
  };

  return (
    <div className="contact-form" id="form">
      <form onSubmit={handleSubmit}>
        <div className="formWrap">
          <p>
            <span className="tag">お名前（必須）</span>
            <br />
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </p>
        </div>

        <div className="formWrap">
          <p>
            <span className="tag">メールアドレス（必須）</span>
            <br />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </p>
        </div>

        <div className="formWrap">
          <p>
            <span className="tag">会社名（任意）</span>
            <br />
            <input
              type="text"
              name="company"
              value={formData.company}
              onChange={handleChange}
            />
          </p>
        </div>

        <div className="formWrap">
          <p>
            <span className="tag">メッセージ本文</span>
            <br />
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
            />
          </p>
        </div>

        <div className="formWrap">
          <ReCAPTCHA
            ref={captchaRef}
            sitekey="6Le2ES4sAAAAAM-itrRzxzKt7tUJWk9nNjPZklsy"
            onChange={(value) => setToken(value || "")}
          />
        </div>

        <button type="submit" disabled={sending}>
          {sending ? "送信中…" : "送信"}
        </button>
        {message && (
          <p className="message" role="alert">
            {message}
          </p>
        )}
      </form>

      <p className="recaptcha-note">
        このサイトは reCAPTCHA によって保護されています。
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
        >
          プライバシーポリシー
        </a>{" "}
        と{" "}
        <a
          href="https://policies.google.com/terms"
          target="_blank"
          rel="noopener noreferrer"
        >
          利用規約
        </a>{" "}
        が適用されます。
      </p>

      <dialog
        ref={dialogRef}
        className="sentDialog"
        aria-labelledby="sent-title"
        onClose={() => setSent(false)}
      >
        <p className="sentDialog__title" id="sent-title">
          送信できました
        </p>
        <p className="sentDialog__text">
          お問い合わせありがとうございます。
          <br />
          内容を確認のうえ、ご連絡いたします。
        </p>
        <button type="button" onClick={() => dialogRef.current?.close()}>
          閉じる
        </button>
      </dialog>
    </div>
  );
};

export default ContactForm;
