import {
  EXAMPLE_COMMANDS,
  EXAMPLE_RPCS,
  EXAMPLE_STATE_KEY,
  NOTIFY_TYPES,
  type NotifyType,
} from '@openv/contracts';
import { Characters, Rpc, State, Ui, Zones } from '@openv/sdk-client';
import { describeKeys } from './keys.ts';

// F8: `example [note]`. Everything printed comes from the server except the client's own zone hint.
RegisterCommand(
  EXAMPLE_COMMANDS.example,
  async (_source: number, args: string[]) => {
    if (args[0] === 'keys') return console.log(`example: ${describeKeys()}`);
    if (args[0] === 'notify') {
      const type = (NOTIFY_TYPES as readonly string[]).includes(args[1] ?? '')
        ? (args[1] as NotifyType)
        : 'info';
      const message = args.slice(2).join(' ') || `A ${type} notification from openv-example`;
      return console.log(`example: notify ${Ui.notify({ type, message }) ? 'shown' : 'refused'}`);
    }
    if (args[0] === 'persist') {
      const on = args[1] !== 'off';
      if (on)
        Ui.notify({
          type: 'info',
          id: 'example:persist',
          title: 'Persistent',
          message: 'Stays until `example persist off`',
        });
      else Ui.notifyRemove('example:persist');
      return;
    }
    if (args[0] === 'confirm') {
      const accepted = await Ui.confirm({
        title: 'Are you sure?',
        description: 'openv-example asks. Escape declines.',
        accept: 'Yes',
        deny: 'No',
      });
      return console.log(`example: confirm ${accepted ? 'accepted' : 'declined'}`);
    }
    if (args[0] === 'progress') {
      const duration = Math.min(60_000, Math.max(500, Number(args[1]) || 5000));
      const result = await Ui.progress({
        label: 'Stretching',
        duration,
        controls: { movement: true, combat: true },
        animation: { scenario: 'WORLD_HUMAN_MUSCLE_FLEX' },
      });
      return console.log(`example: progress ${result}`);
    }
    if (args[0] === 'prompt') {
      if (args[1] === 'off') return Ui.actionHide('example:prompt');
      Ui.actionShow('example:prompt', '{keybind}secondary_action{/keybind} Wave at people');
      return;
    }
    if (args[0] === 'info') {
      if (args[1] === 'off') return Ui.infoClose();
      Ui.infoShow('Blackjack', 'Minimum bet $100\nMaximum bet $5,000\nDealer stands on 17');
      return;
    }
    if (args[0] === 'input') {
      const values = await Ui.input({
        title: 'Give cash',
        label: 'Amount to give',
        fields: [
          { id: 'amount', type: 'number', label: 'Amount', min: 1, max: 9_999_999, required: true },
          {
            id: 'reason',
            type: 'select',
            label: 'Reason',
            options: [
              { value: 'gift', label: 'Gift' },
              { value: 'debt', label: 'Paying a debt' },
            ],
          },
          { id: 'note', type: 'multiline', label: 'Note', maxLength: 200 },
        ],
      });
      return console.log(`example: input ${values ? JSON.stringify(values) : 'cancelled'}`);
    }
    if (args[0] === 'settings') {
      const extras = Ui.menu('example_extras', 'Extras');
      extras.checkbox('Roof rack', { checked: false }, (on) => console.log(`example: roof rack ${on}`));
      extras.back('Back');
      const menu = Ui.menu(
        'example_settings',
        'Settings',
        { onClose: () => console.log('example: settings closed') },
        { canLoseFocus: true },
      );
      menu.text('Paint', ['heading']);
      menu.colorPicker({ value: { r: 47, g: 212, b: 193 } }, (c) =>
        console.log(`example: colour ${JSON.stringify(c)}`),
      );
      menu.colorList(
        {
          label: 'Pearlescent',
          value: 0,
          colors: [
            { label: 'White', hex: '#f1f3f5' },
            { label: 'Red', hex: '#d93b3b' },
            { label: 'Blue', hex: '#3b6fd9' },
          ],
        },
        (i) => console.log(`example: pearlescent ${i}`),
      );
      menu.slider('Tint', { min: 0, max: 100, step: 5, value: 40 }, (v) => console.log(`example: tint ${v}`));
      menu.ticker(
        'Wheels',
        { min: 0, max: 3, value: 0, choices: ['Stock', 'Sport', 'Muscle', 'Offroad'] },
        (v) => console.log(`example: wheels ${v}`),
      );
      const plate = menu.input('Plate text', { maxLength: 8, value: 'OPENV' }, (v) =>
        console.log(`example: plate ${v}`),
      );
      menu.select(
        'Plate style',
        {
          value: 'blue',
          options: [
            { value: 'blue', label: 'Blue on white' },
            { value: 'yellow', label: 'Yellow on black' },
          ],
        },
        (v) => console.log(`example: style ${v}`),
      );
      menu.number('Livery', { min: 0, max: 10, value: 2 }, (v) => console.log(`example: livery ${v}`));
      menu.submenu('Extras', extras);
      const clicks = { n: 0 };
      const counter = menu.advanced('Press me', { secondary: '0' }, () => {
        clicks.n += 1;
        menu.update(counter, { secondary: String(clicks.n) });
        menu.update(plate, { value: `OPENV${clicks.n}`.slice(0, 8) });
      });
      menu.button('Close', { tone: 'danger' }, () => menu.close());
      menu.show();
      return;
    }
    if (args[0] === 'menu') {
      const choice = await Ui.listMenu({
        main: {
          label: 'Vending machine',
          items: [
            { label: 'Buy drink', description: '$2.00', icon: 'drop', value: 'drink' },
            { label: 'Buy snack', description: '$3.00', icon: 'food', value: 'snack' },
            { label: 'More', submenu: 'more' },
            { label: 'Out of order', disabled: true, icon: 'alert' },
          ],
        },
        more: { label: 'More', items: [{ label: 'Report broken', icon: 'alert', value: 'report' }] },
      });
      return console.log(`example: menu ${choice ?? 'closed'}`);
    }
    if (args[0] === 'me') {
      const me = Characters.local();
      return console.log(
        me
          ? `example: ${me.firstName} ${me.lastName}, state id ${me.stateId}`
          : 'example: no character in play',
      );
    }
    const note = args.join(' ').slice(0, 64) || undefined;
    const result = await Rpc.call(EXAMPLE_RPCS.greet, { note });
    if (!result.ok) return console.log(`example: ${result.error}`);
    const { principal, zones, greetings } = result.data;
    console.log(`example: you are ${principal}, greeting #${greetings}`);
    console.log(
      `  server says zones: ${zones.join(', ') || 'none'} | client hint: ${Zones.inside().join(', ') || 'none'}`,
    );
    setTimeout(
      () => console.log(`  state ${EXAMPLE_STATE_KEY} = ${String(State.player(EXAMPLE_STATE_KEY))}`),
      500,
    );
  },
  false,
);
