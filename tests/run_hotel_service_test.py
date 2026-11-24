#!/usr/bin/env python
"""Puffle Hotel room service regression.

Boots the real game headlessly with a disposable save and checks that room
service spans every course (hotel, cafe, Club Penguin, kitchen, specialist,
snacks, drinks, sweets), that a stocked dish only pays the tray fee, that a
guest checks in with every need met and is looked after while staying, and
that the service mini-game pays the plates it carried.

    python tests/run_hotel_service_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_hotel_service_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/hotel-service-test.html', 'puffle hotel room service test'))
