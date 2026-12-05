import { useSearchParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import EnquiryForm from "../components/EnquiryForm";
import Icon from "../components/Icon";

const contactInfo = [
	{
		icon: "pin",
		title: "Address",
		text: "1st Floor, No.6/352, Dhanalakshmi Nagar, Avadi, Tamil Nadu 600072.",
	},
	{ icon: "phone", title: "Phone", text: "+91 7200037575" },
	{ icon: "mail", title: "Email", text: "info@fiitjobs.com" },
	{
		icon: "clock",
		title: "Working hours",
		text: "Sunday to Saturday, 9:00 AM - 9:00 PM",
	},
];

function Contact() {
	const [searchParams] = useSearchParams();
	const courseName = searchParams.get("course") || "";
	const courseId = searchParams.get("courseId") || "";
	const isCourseEnquiry = searchParams.get("type") === "course";

	return (
		<div className="page">
			<PageHeader
				title={isCourseEnquiry ? "Course enquiry" : "Contact us"}
				subtitle={
					isCourseEnquiry
						? `Ask about ${courseName}.`
						: "Questions about jobs, services or courses? Send us a message."
				}
			/>

			<section className="section">
				<div className="container split">
					<div>
						<h2>Get in touch</h2>
						<p className="muted">
							All contact details below are for FIIT Jobs.
						</p>
						<div className="contact-list">
							{contactInfo.map((item) => (
								<div key={item.title} className="contact-item">
									<div className="icon-box">
										<Icon name={item.icon} size={22} />
									</div>
									<div>
										<strong>{item.title}</strong>
										<p>{item.text}</p>
									</div>
								</div>
							))}
						</div>
					</div>

					<EnquiryForm
						title={
							isCourseEnquiry
								? `Enquire about ${courseName}`
								: "Send us a message"
						}
						subtitle="Fill in the form and our team will get back to you."
						enquiry={{
							type: isCourseEnquiry ? "course" : "contact",
							subject: isCourseEnquiry
								? `Course enquiry: ${courseName}`
								: "",
							relatedId: isCourseEnquiry ? courseId : null,
							relatedModel: isCourseEnquiry ? "Course" : "",
						}}
					/>
				</div>
			</section>
		</div>
	);
}

export default Contact;
