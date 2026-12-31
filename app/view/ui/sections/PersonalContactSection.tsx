import { Button } from '../Button';
import { COUNTRIES } from '../countries';
import { FormField } from '../FormField';
import { FormGrid } from '../FormGrid';
import { SectionCard } from '../SectionCard';
import { GroupTitle } from './PageHeader';

export function PersonalContactSection() {
  return (
    <>
      <GroupTitle title="Personal Info" />
      <SectionCard
        title="Names & contact"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <FormGrid>
          <FormField id="first" label="First name *" placeholder="Alex" />
          <FormField id="preferred" label="Preferred name" placeholder="Alex" />
          <FormField id="middle" label="Middle name" placeholder="Jordan" />
          <FormField id="last" label="Last name *" placeholder="Morgan" />
          <FormField
            id="email"
            label="Email *"
            placeholder="alex@example.com"
          />
          <FormField id="phone" label="Phone" placeholder="+1 555 010 1234" />
        </FormGrid>
      </SectionCard>

      <SectionCard
        title="Online presence"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <FormGrid>
          <FormField
            id="linkedin"
            label="LinkedIn"
            placeholder="linkedin.com/in/alexmorgan"
          />
          <FormField
            id="github"
            label="GitHub"
            placeholder="github.com/alexmorgan"
          />
          <FormField
            id="site"
            label="Personal site"
            placeholder="alexmorgan.dev"
          />
        </FormGrid>
      </SectionCard>

      <SectionCard
        title="Address"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <FormGrid>
          <FormField
            id="addr1"
            label="Address line 1"
            placeholder="123 Example Street"
            wide
          />
          <FormField id="addr2" label="Address line 2" placeholder="Apt 4B" />
          <FormField id="city" label="City" placeholder="Seattle" />
          <FormField id="state" label="State / province" placeholder="WA" />
          <FormField id="postal" label="Postal code" placeholder="98101" />
          <FormField
            id="country"
            label="Country"
            placeholder="United States"
            suggestions={COUNTRIES}
          />
        </FormGrid>
      </SectionCard>
    </>
  );
}
